import { NextRequest, NextResponse } from "next/server";
import { getDemoVetByEmail, hashDemoPassword } from "@/lib/demoStore";
import { query } from "@/lib/mysql";

type VetRow = {
  id: number;
  practiceId: number;
  name: string;
  phone: string;
  email: string;
  passwordHash: string;
};

const useDemoMode = process.env.DEMO_MODE !== "false";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  if (useDemoMode) {
    const user = await getDemoVetByEmail(email);
    if (!user || user.passwordHash !== hashDemoPassword(password)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    return NextResponse.json({
      vet: {
        id: Number(user.id),
        practiceId: Number(user.practiceId),
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
      mode: "demo",
    });
  }

  try {
    const rows = await query<VetRow[]>(
      `SELECT id, practice_id AS practiceId, name, phone, email, password_hash AS passwordHash
       FROM portal_vet_users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    const user = rows[0];
    if (!user || user.passwordHash !== hashDemoPassword(password)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    return NextResponse.json({
      vet: {
        id: Number(user.id),
        practiceId: Number(user.practiceId),
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
      mode: "database",
    });
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
  }
}
