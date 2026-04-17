import { NextRequest, NextResponse } from "next/server";
import { addDemoRegistration } from "@/lib/demoStore";

type RegistrationPayload = {
  policyAccepted: boolean;
  practiceId: number;
  hospitalName: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  fax?: string;
  firstName: string;
  lastName: string;
  email: string;
  confirmEmail: string;
  billingHospitalName: string;
  billingContactName: string;
  billingContactPhone: string;
  invoiceEmail: string;
  invoiceEmail2?: string;
  paymentType: "checking" | "credit_card";
  signature: string;
  signatureDate: string;
};

const useDemoMode = process.env.DEMO_MODE !== "false";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Partial<RegistrationPayload>;

  const requiredText = [
    body.hospitalName,
    body.address,
    body.city,
    body.state,
    body.zip,
    body.phone,
    body.firstName,
    body.lastName,
    body.email,
    body.confirmEmail,
    body.billingHospitalName,
    body.billingContactName,
    body.billingContactPhone,
    body.invoiceEmail,
    body.paymentType,
    body.signature,
    body.signatureDate,
  ];

  if (!body.policyAccepted) {
    return NextResponse.json({ error: "Credit policy must be accepted" }, { status: 400 });
  }

  if (!body.practiceId || requiredText.some((value) => !String(value || "").trim())) {
    return NextResponse.json({ error: "Please complete all required fields" }, { status: 400 });
  }

  if (String(body.email).toLowerCase() !== String(body.confirmEmail).toLowerCase()) {
    return NextResponse.json({ error: "Email and confirm email do not match" }, { status: 400 });
  }

  if (!useDemoMode) {
    return NextResponse.json({ ok: true, mode: "database" });
  }

  const created = await addDemoRegistration({
    policyAccepted: true,
    practiceId: Number(body.practiceId),
    hospitalName: String(body.hospitalName),
    address: String(body.address),
    city: String(body.city),
    state: String(body.state),
    zip: String(body.zip),
    phone: String(body.phone),
    fax: String(body.fax || ""),
    firstName: String(body.firstName),
    lastName: String(body.lastName),
    email: String(body.email).toLowerCase(),
    confirmEmail: String(body.confirmEmail).toLowerCase(),
    billingHospitalName: String(body.billingHospitalName),
    billingContactName: String(body.billingContactName),
    billingContactPhone: String(body.billingContactPhone),
    invoiceEmail: String(body.invoiceEmail).toLowerCase(),
    invoiceEmail2: String(body.invoiceEmail2 || "").toLowerCase(),
    paymentType: body.paymentType as "checking" | "credit_card",
    signature: String(body.signature),
    signatureDate: String(body.signatureDate),
  });

  return NextResponse.json({ ok: true, mode: "demo", registrationId: created.id });
}
