import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader } from "mysql2";
import { query } from "@/lib/mysql";
import { registerDemoVetUser, hashDemoPassword } from "@/lib/demoStore";

const useDemoMode = process.env.DEMO_MODE !== "false";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));

  const practiceId = Number(body.practiceId);
  const name = String(body.name || "").trim();
  const phone = String(body.phone || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!practiceId || !name || !phone || !email || !password) {
    return NextResponse.json(
      { error: "practiceId, name, phone, email, and password are required" },
      { status: 400 }
    );
  }

  if (useDemoMode) {
    try {
      const user = await registerDemoVetUser({
        practiceId,
        name,
        phone,
        email,
        password,
      });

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
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        String((error as { code?: string }).code) === "ER_DUP_ENTRY"
      ) {
        return NextResponse.json({ error: "Email already exists" }, { status: 409 });
      }

      return NextResponse.json({ error: "Registration failed" }, { status: 500 });
    }
  }

  try {
    await query(
      `CREATE TABLE IF NOT EXISTS portal_vet_users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        practice_id INT NOT NULL,
        name VARCHAR(120) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(200) NOT NULL,
        password_hash VARCHAR(64) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uniq_portal_vet_email (email)
      )`
    );

    const insert = await query<ResultSetHeader>(
      `INSERT INTO portal_vet_users (practice_id, name, phone, email, password_hash)
       VALUES (?, ?, ?, ?, ?)`,
      [practiceId, name, phone, email, hashDemoPassword(password)]
    );

    return NextResponse.json({
      vet: {
        id: Number(insert.insertId),
        practiceId,
        name,
        phone,
        email,
      },
      mode: "database",
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      String((error as { code?: string }).code) === "ER_DUP_ENTRY"
    ) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }

    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
