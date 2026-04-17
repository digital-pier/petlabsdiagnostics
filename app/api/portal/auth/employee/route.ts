import { NextRequest, NextResponse } from "next/server";

const defaultEmployeeEmail = "labtech@petlabsdiagnostics.com";
const defaultEmployeePassword = "Petlabs!2026";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  const validEmail = (process.env.EMPLOYEE_PORTAL_EMAIL || defaultEmployeeEmail).toLowerCase();
  const validPassword = process.env.EMPLOYEE_PORTAL_PASSWORD || defaultEmployeePassword;

  if (email === validEmail && password === validPassword) {
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: "Invalid credentials" }, { status: 401 });
}
