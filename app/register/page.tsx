"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileText } from "lucide-react";

type Practice = {
  id: number;
  name: string;
};

type RegistrationForm = {
  policyAccepted: boolean;
  practiceId: number;
  hospitalName: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  fax: string;
  firstName: string;
  lastName: string;
  email: string;
  confirmEmail: string;
  password: string;
  billingHospitalName: string;
  billingContactName: string;
  billingContactPhone: string;
  invoiceEmail: string;
  invoiceEmail2: string;
  paymentType: "checking" | "credit_card";
  signature: string;
  signatureDate: string;
};

const states = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
];

const emptyForm: RegistrationForm = {
  policyAccepted: false,
  practiceId: 178,
  hospitalName: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  phone: "",
  fax: "",
  firstName: "",
  lastName: "",
  email: "",
  confirmEmail: "",
  password: "",
  billingHospitalName: "",
  billingContactName: "",
  billingContactPhone: "",
  invoiceEmail: "",
  invoiceEmail2: "",
  paymentType: "checking",
  signature: "",
  signatureDate: "",
};

export default function RegistrationPage() {
  const [practices, setPractices] = useState<Practice[]>([]);
  const [form, setForm] = useState<RegistrationForm>(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadPractices = async () => {
      try {
        const response = await fetch("/api/portal/practices", { cache: "no-store" });
        const payload = (await response.json()) as { practices?: Practice[] };
        if (payload.practices && payload.practices.length > 0) {
          setPractices(payload.practices);
          setForm((current) => ({ ...current, practiceId: payload.practices![0].id }));
        }
      } catch {
        setPractices([{ id: 178, name: "Red Star Veterinary Clinic" }]);
      }
    };

    void loadPractices();
  }, []);

  const selectedPractice = useMemo(
    () => practices.find((item) => item.id === form.practiceId),
    [form.practiceId, practices]
  );

  const update = <K extends keyof RegistrationForm>(key: K, value: RegistrationForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.policyAccepted) {
      setError("Please accept the credit policy.");
      return;
    }

    if (form.email.trim().toLowerCase() !== form.confirmEmail.trim().toLowerCase()) {
      setError("Email and confirm email must match.");
      return;
    }

    if (form.password.length < 6 || form.password.length > 20) {
      setError("Password must be between 6 and 20 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const intake = await fetch("/api/portal/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const intakePayload = (await intake.json()) as { error?: string };
      if (!intake.ok) {
        setError(intakePayload.error || "Registration form validation failed.");
        setSubmitting(false);
        return;
      }

      const account = await fetch("/api/portal/auth/vet/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          practiceId: form.practiceId,
          name: `${form.firstName} ${form.lastName}`.trim(),
          phone: form.phone,
          email: form.email,
          password: form.password,
        }),
      });

      const accountPayload = (await account.json()) as { error?: string };
      if (!account.ok) {
        setError(accountPayload.error || "Unable to create portal account.");
        setSubmitting(false);
        return;
      }

      setSuccess("Registration submitted. Your portal account has been created.");
      setForm({ ...emptyForm, practiceId: form.practiceId });
    } catch {
      setError("Unable to submit registration right now.");
    }

    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/90 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-cyan-300">Petlabs Registration</p>
            <h1 className="text-lg font-semibold text-white">Registration For Account</h1>
          </div>
          <Link href="/workspace" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Back to Workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 pb-16">
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold text-white">Credit Policy</h2>
            <p className="text-sm text-slate-300 mt-2">
              Invoices are prepared on the first of each month for the previous month&apos;s requisitions.
              Invoices are delivered via email. A valid payment method must be on file before requisitions are processed.
            </p>
            <label className="mt-4 flex items-start gap-3 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={form.policyAccepted}
                onChange={(event) => update("policyAccepted", event.target.checked)}
                className="mt-1"
              />
              I have read and understand the Petlabs Diagnostic Laboratories Inc. credit policy.
            </label>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold text-white">Recurring Payment Authorization</h2>
            <p className="text-sm text-slate-300 mt-2">
              I authorize Petlabs to initiate either an electronic debit against my bank account or to charge my credit card according to the credit policy.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <input className="input" placeholder="Hospital Name" value={form.billingHospitalName} onChange={(e) => update("billingHospitalName", e.target.value)} required />
              <input className="input" placeholder="Billing Contact Name" value={form.billingContactName} onChange={(e) => update("billingContactName", e.target.value)} required />
              <input className="input" placeholder="Billing Contact Phone" value={form.billingContactPhone} onChange={(e) => update("billingContactPhone", e.target.value)} required />
              <input className="input" placeholder="Invoice Email Address" type="email" value={form.invoiceEmail} onChange={(e) => update("invoiceEmail", e.target.value)} required />
              <input className="input sm:col-span-2" placeholder="Second Invoice Email Address (optional)" type="email" value={form.invoiceEmail2} onChange={(e) => update("invoiceEmail2", e.target.value)} />
            </div>
            <div className="mt-4 flex flex-col sm:flex-row gap-4 text-sm text-slate-200">
              <label className="inline-flex items-center gap-2">
                <input type="radio" checked={form.paymentType === "checking"} onChange={() => update("paymentType", "checking")} />
                Bank Draft from checking account
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="radio" checked={form.paymentType === "credit_card"} onChange={() => update("paymentType", "credit_card")} />
                Credit Card
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <input className="input" placeholder="Electronic Signature" value={form.signature} onChange={(e) => update("signature", e.target.value)} required />
              <input className="input" placeholder="Signature Date" type="date" value={form.signatureDate} onChange={(e) => update("signatureDate", e.target.value)} required />
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold text-white">Registration To Access Records</h2>
            <p className="text-sm text-slate-300 mt-2">Password must be between 6 and 20 characters.</p>
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <select className="input sm:col-span-2" value={form.practiceId} onChange={(e) => update("practiceId", Number(e.target.value))} required>
                {practices.map((practice) => (
                  <option key={practice.id} value={practice.id}>{practice.name}</option>
                ))}
              </select>
              <input className="input sm:col-span-2" placeholder="Hospital Name" value={form.hospitalName} onChange={(e) => update("hospitalName", e.target.value)} required />
              <input className="input sm:col-span-2" placeholder="Address" value={form.address} onChange={(e) => update("address", e.target.value)} required />
              <input className="input" placeholder="City" value={form.city} onChange={(e) => update("city", e.target.value)} required />
              <select className="input" value={form.state} onChange={(e) => update("state", e.target.value)} required>
                <option value="">Select State</option>
                {states.map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
              <input className="input" placeholder="Zip" value={form.zip} onChange={(e) => update("zip", e.target.value)} required />
              <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} required />
              <input className="input" placeholder="Fax (optional)" value={form.fax} onChange={(e) => update("fax", e.target.value)} />
              <input className="input" placeholder="First Name" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} required />
              <input className="input" placeholder="Last Name" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} required />
              <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
              <input className="input" placeholder="Confirm Email" type="email" value={form.confirmEmail} onChange={(e) => update("confirmEmail", e.target.value)} required />
              <input className="input sm:col-span-2" placeholder="Password" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required />
            </div>
          </section>

          {error && <p className="text-sm text-rose-300">{error}</p>}
          {success && (
            <div className="rounded-xl border border-emerald-300/40 bg-emerald-400/10 p-3 text-sm text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {success}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button type="reset" onClick={() => setForm({ ...emptyForm, practiceId: form.practiceId })} className="px-4 py-2 rounded-lg bg-slate-700 text-white text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-900 text-sm font-semibold hover:bg-cyan-300 disabled:opacity-60">
              {submitting ? "Submitting..." : "Submit Registration"}
            </button>
            <Link href="/workspace" className="px-4 py-2 rounded-lg border border-white/20 text-white text-sm font-semibold inline-flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Go to Vet Login
            </Link>
          </div>

          {selectedPractice && (
            <p className="text-xs text-slate-400">Selected portal practice: {selectedPractice.name}</p>
          )}
        </form>
      </main>

      <style jsx>{`
        .input {
          width: 100%;
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: #020617;
          color: #e2e8f0;
          border-radius: 0.5rem;
          padding: 0.55rem 0.75rem;
          font-size: 0.875rem;
        }
        .input:focus {
          outline: none;
          box-shadow: 0 0 0 2px #22d3ee;
        }
      `}</style>
    </div>
  );
}
