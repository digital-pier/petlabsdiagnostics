"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Download,
  FileText,
  LogIn,
  Mail,
  MapPin,
  Phone,
  Shield,
  Upload,
} from "lucide-react";

type Practice = {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  contactName: string;
  contactEmail: string;
};

type VetAccount = {
  id: number;
  practiceId: number;
  name: string;
  phone: string;
  email: string;
};

type PdfRecord = {
  id: number;
  practiceId: number;
  title: string;
  fileName: string;
  fileDate: string;
  uploadedAt: string;
  uploadedBy: string;
  href: string;
};

const EMPLOYEE_CREDENTIALS = {
  email: "labtech@petlabsdiagnostics.com",
  password: "Petlabs!2026",
};

const DEFAULT_PRACTICES: Practice[] = [
  {
    id: 178,
    name: "Red Star Veterinary Clinic",
    address: "5447 Lincoln St E",
    city: "East Canton",
    state: "OH",
    zip: "44730",
    phone: "330-871-8013",
    contactName: "Tricia Pugh",
    contactEmail: "results@redstarvet.com",
  },
  {
    id: 215,
    name: "Creekside Animal Clinic",
    address: "3592 South Cleveland Massillon Rd",
    city: "Norton",
    state: "OH",
    zip: "44203",
    phone: "330-825-9556",
    contactName: "Michelle Messner",
    contactEmail: "creekside@creeksideanimalclinic.net",
  },
  {
    id: 641,
    name: "Auglaize Animal Hospital",
    address: "1410 Defiance St",
    city: "Wapakoneta",
    state: "OH",
    zip: "45895",
    phone: "419-738-9300",
    contactName: "Madison Sandusky",
    contactEmail: "auglaizeanimalhospital@gmail.com",
  },
];

const DEFAULT_RECORDS: PdfRecord[] = [
  {
    id: 205542,
    practiceId: 178,
    title: "PATH Bellator Nero",
    fileName: "RedStarPATHBELLATORNERO.pdf",
    fileDate: "2023-09-01",
    uploadedAt: "2023-09-01T19:21:56",
    uploadedBy: "Lab Team",
    href: "/demo-report.pdf",
  },
  {
    id: 205466,
    practiceId: 215,
    title: "Strep Group Test - Tank",
    fileName: "MessnerSTREPGTANK.pdf",
    fileDate: "2023-08-31",
    uploadedAt: "2023-08-31T18:24:14",
    uploadedBy: "Lab Team",
    href: "/demo-report.pdf",
  },
  {
    id: 205488,
    practiceId: 641,
    title: "Pathology - Georgia",
    fileName: "AuglaizePATHGEORGIA.pdf",
    fileDate: "2023-09-01",
    uploadedAt: "2023-09-01T14:33:46",
    uploadedBy: "Lab Team",
    href: "/demo-report.pdf",
  },
];

const formatPrettyDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export default function PortalApp() {
  const [activeSide, setActiveSide] = useState<"employee" | "vet">("employee");
  const [practices, setPractices] = useState<Practice[]>(DEFAULT_PRACTICES);
  const [records, setRecords] = useState<PdfRecord[]>(DEFAULT_RECORDS);
  const [selectedPracticeId, setSelectedPracticeId] = useState<number>(DEFAULT_PRACTICES[0].id);

  const [employeeEmail, setEmployeeEmail] = useState("");
  const [employeePassword, setEmployeePassword] = useState("");
  const [employeeError, setEmployeeError] = useState("");
  const [isEmployeeAuthed, setIsEmployeeAuthed] = useState(false);

  const [vetEmail, setVetEmail] = useState("");
  const [vetPassword, setVetPassword] = useState("");
  const [vetError, setVetError] = useState("");
  const [currentVet, setCurrentVet] = useState<VetAccount | null>(null);

  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFiles, setUploadFiles] = useState<FileList | null>(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [backendMode, setBackendMode] = useState<"demo" | "database" | "fallback">("fallback");

  useEffect(() => {
    let isMounted = true;

    const loadPractices = async () => {
      try {
        const response = await fetch("/api/portal/practices", { cache: "no-store" });
        const payload = (await response.json()) as {
          practices?: Practice[];
          mode?: "demo" | "database";
        };
        if (isMounted && payload.practices && payload.practices.length > 0) {
          setPractices(payload.practices);
          setSelectedPracticeId(payload.practices[0].id);
          setBackendMode(payload.mode ?? "fallback");
        }
      } catch {
        setBackendMode("fallback");
      }
    };

    void loadPractices();
    return () => {
      isMounted = false;
    };
  }, []);

  const loadDocuments = async (practiceId: number) => {
    try {
      const response = await fetch(`/api/portal/documents?practiceId=${practiceId}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as {
        documents?: PdfRecord[];
        mode?: "demo" | "database";
      };
      if (payload.documents) {
        const remoteDocs = payload.documents ?? [];
        setRecords((current) => {
          const filtered = current.filter((record) => record.practiceId !== practiceId);
          return [...remoteDocs, ...filtered];
        });
        if (payload.mode) {
          setBackendMode(payload.mode);
        }
      }
    } catch {
      // Keep local seeded fallback.
    }
  };

  const handleSelectPractice = (practiceId: number) => {
    setSelectedPracticeId(practiceId);
    void loadDocuments(practiceId);
  };

  const selectedPractice = useMemo(
    () => practices.find((practice) => practice.id === selectedPracticeId) ?? practices[0],
    [practices, selectedPracticeId]
  );

  const selectedPracticeRecords = useMemo(
    () =>
      records
        .filter((record) => record.practiceId === selectedPracticeId)
        .sort((a, b) => b.fileDate.localeCompare(a.fileDate)),
    [records, selectedPracticeId]
  );

  const vetRecords = useMemo(() => {
    if (!currentVet) {
      return [];
    }

    return records
      .filter((record) => record.practiceId === currentVet.practiceId)
      .sort((a, b) => b.fileDate.localeCompare(a.fileDate));
  }, [currentVet, records]);

  const handleEmployeeLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const response = await fetch("/api/portal/auth/employee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: employeeEmail, password: employeePassword }),
      });

      if (response.ok) {
        setIsEmployeeAuthed(true);
        setEmployeeError("");
        return;
      }
    } catch {
      // Fall through to local fallback.
    }

    if (
      employeeEmail.trim().toLowerCase() === EMPLOYEE_CREDENTIALS.email &&
      employeePassword === EMPLOYEE_CREDENTIALS.password
    ) {
      setIsEmployeeAuthed(true);
      setEmployeeError("");
      return;
    }

    setEmployeeError("Invalid employee credentials.");
  };

  const handleVetLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const response = await fetch("/api/portal/auth/vet/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: vetEmail, password: vetPassword }),
      });

      const payload = (await response.json()) as { vet?: VetAccount; error?: string };
      if (response.ok && payload.vet) {
        setCurrentVet(payload.vet);
        setVetError("");
        await loadDocuments(payload.vet.practiceId);
        return;
      }

      setVetError(payload.error || "Invalid email or password.");
    } catch {
      if (vetEmail.trim().toLowerCase() === "results@redstarvet.com" && vetPassword === "VetPortal!2026") {
        const demoVet: VetAccount = {
          id: 1,
          practiceId: 178,
          name: "Tricia Pugh",
          phone: "330-871-8013",
          email: "results@redstarvet.com",
        };
        setCurrentVet(demoVet);
        setVetError("");
      } else {
        setVetError("Unable to sign in. Check credentials and try again.");
      }
    }
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!uploadFiles || uploadFiles.length === 0) {
      setUploadMessage("Select at least one PDF before uploading.");
      return;
    }

    const formData = new FormData();
    formData.append("practiceId", String(selectedPracticeId));
    formData.append("title", uploadTitle);
    formData.append("uploadedBy", "Lab Employee");

    Array.from(uploadFiles).forEach((file) => {
      formData.append("files", file);
    });

    try {
      const response = await fetch("/api/portal/documents", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        created?: PdfRecord[];
        error?: string;
        mode?: "demo" | "database";
      };
      if (!response.ok || !payload.created) {
        setUploadMessage(payload.error || "Upload failed.");
        return;
      }

      setRecords((current) => [...payload.created!, ...current]);
      setUploadTitle("");
      setUploadFiles(null);
      setUploadMessage(`${payload.created.length} PDF uploaded to ${selectedPractice.name}.`);
      if (payload.mode) {
        setBackendMode(payload.mode);
      }
      return;
    } catch {
      // Local fallback with object URLs if API is unavailable.
    }

    const now = new Date();
    const createdLocal = Array.from(uploadFiles)
      .filter((file) => file.type === "application/pdf")
      .map((file, index): PdfRecord => ({
        id: Date.now() + index,
        practiceId: selectedPracticeId,
        title: uploadTitle.trim() || file.name.replace(/\.pdf$/i, ""),
        fileName: file.name,
        fileDate: now.toISOString().slice(0, 10),
        uploadedAt: now.toISOString(),
        uploadedBy: "Lab Employee",
        href: URL.createObjectURL(file),
      }));

    if (createdLocal.length === 0) {
      setUploadMessage("Only PDF files are allowed.");
      return;
    }

    setRecords((current) => [...createdLocal, ...current]);
    setUploadTitle("");
    setUploadFiles(null);
    setUploadMessage(`${createdLocal.length} PDF uploaded in local demo mode.`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/90 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-cyan-300">Petlabs Portal</p>
            <h1 className="text-lg font-semibold text-white">Lab Upload + Vet Delivery Workspace</h1>
          </div>
          <Link
            href="/"
            className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
          >
            Back to Site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-16">
        <section className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-slate-900 to-slate-900 p-5 mb-6">
          <p className="text-sm text-cyan-200 leading-relaxed">
            Employee and veterinarian portal with MySQL API integration for practices and PDFs.
          </p>
          <p className="text-xs mt-2 text-slate-300">
            Mode:{" "}
            {backendMode === "database"
              ? "Database Connected"
              : backendMode === "demo"
                ? "Demo File Storage"
                : "Local Fallback"}
          </p>
        </section>

        <section className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-slate-900 p-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveSide("employee")}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              activeSide === "employee"
                ? "bg-cyan-500 text-slate-900"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Employee Side
          </button>
          <button
            type="button"
            onClick={() => setActiveSide("vet")}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              activeSide === "vet"
                ? "bg-cyan-500 text-slate-900"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Vet Side
          </button>
        </section>

        {activeSide === "employee" && (
          <section className="space-y-6">
            {!isEmployeeAuthed ? (
              <article className="rounded-2xl border border-white/10 bg-slate-900 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-cyan-300" />
                  <h2 className="text-xl font-semibold text-white">Employee Login</h2>
                </div>
                <form onSubmit={handleEmployeeLogin} className="space-y-3">
                  <input
                    type="email"
                    value={employeeEmail}
                    onChange={(event) => setEmployeeEmail(event.target.value)}
                    placeholder="Employee email"
                    className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                  <input
                    type="password"
                    value={employeePassword}
                    onChange={(event) => setEmployeePassword(event.target.value)}
                    placeholder="Password"
                    className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-cyan-300 transition-colors flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    Login to Employee Workspace
                  </button>
                </form>
                {employeeError && <p className="text-rose-300 text-sm mt-3">{employeeError}</p>}
                <p className="text-xs text-slate-400 mt-4">
                  Demo login: {EMPLOYEE_CREDENTIALS.email} / {EMPLOYEE_CREDENTIALS.password}
                </p>
              </article>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
                <article className="rounded-2xl border border-white/10 bg-slate-900 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Upload className="w-5 h-5 text-cyan-300" />
                    <h2 className="text-xl font-semibold text-white">Upload PDFs to Vet Practice</h2>
                  </div>

                  <form onSubmit={handleUpload} className="space-y-3">
                    <label className="text-xs uppercase tracking-wide text-slate-300">Select Practice</label>
                    <select
                      value={selectedPracticeId}
                      onChange={(event) => handleSelectPractice(Number(event.target.value))}
                      className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    >
                      {practices.map((practice) => (
                        <option value={practice.id} key={practice.id}>
                          {practice.name}
                        </option>
                      ))}
                    </select>

                    <label className="text-xs uppercase tracking-wide text-slate-300">
                      Optional Report Title
                    </label>
                    <input
                      value={uploadTitle}
                      onChange={(event) => setUploadTitle(event.target.value)}
                      placeholder="e.g. Histopathology Addendum"
                      className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />

                    <label className="text-xs uppercase tracking-wide text-slate-300">PDF Files</label>
                    <input
                      type="file"
                      accept="application/pdf"
                      multiple
                      onChange={(event) => setUploadFiles(event.target.files)}
                      className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-cyan-400 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-900"
                    />

                    <button
                      type="submit"
                      className="w-full rounded-lg bg-emerald-400 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-300 transition-colors"
                    >
                      Upload to {selectedPractice.name}
                    </button>
                  </form>

                  {uploadMessage && (
                    <div className="mt-4 rounded-lg border border-emerald-300/40 bg-emerald-400/10 p-3 text-sm text-emerald-200 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      {uploadMessage}
                    </div>
                  )}
                </article>

                <article className="rounded-2xl border border-white/10 bg-slate-900 p-5">
                  <h3 className="text-lg font-semibold text-white mb-3">Selected Practice Details</h3>
                  <div className="space-y-3 text-sm text-slate-200">
                    <p className="font-semibold text-cyan-200">{selectedPractice.name}</p>
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5 text-cyan-300" />
                      {selectedPractice.address}, {selectedPractice.city}, {selectedPractice.state} {selectedPractice.zip}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-cyan-300" />
                      {selectedPractice.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-cyan-300" />
                      {selectedPractice.contactEmail}
                    </p>
                  </div>
                </article>

                <article className="rounded-2xl border border-white/10 bg-slate-900 p-5 lg:col-span-2">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-cyan-300" />
                    <h3 className="text-lg font-semibold text-white">
                      PDFs Uploaded to {selectedPractice.name}
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {selectedPracticeRecords.length === 0 && (
                      <p className="text-sm text-slate-400">No PDFs uploaded for this practice yet.</p>
                    )}
                    {selectedPracticeRecords.map((record) => (
                      <div
                        key={record.id}
                        className="rounded-xl border border-white/10 bg-slate-950 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-white text-sm">{record.title}</p>
                          <p className="text-xs text-slate-400">
                            {record.fileName} • {formatPrettyDate(record.fileDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={record.href}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-md bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-900"
                          >
                            View
                          </a>
                          <a
                            href={record.href}
                            download={record.fileName}
                            className="rounded-md bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="rounded-2xl border border-white/10 bg-slate-900 p-5 lg:col-span-2">
                  <div className="flex items-center gap-2 mb-4">
                    <Building2 className="w-5 h-5 text-cyan-300" />
                    <h3 className="text-lg font-semibold text-white">All Vet Practices</h3>
                  </div>
                  <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {practices.map((practice) => (
                      <div
                        key={practice.id}
                        className="rounded-xl border border-white/10 bg-slate-950 p-3 text-sm"
                      >
                        <p className="font-semibold text-white">{practice.name}</p>
                        <p className="text-slate-400 mt-1">{practice.contactName}</p>
                        <p className="text-slate-400">{practice.contactEmail}</p>
                        <p className="text-slate-400">{practice.phone}</p>
                        <p className="text-slate-500 mt-1 text-xs">
                          {practice.city}, {practice.state}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            )}
          </section>
        )}

        {activeSide === "vet" && (
          <section className="space-y-6">
            {currentVet ? (
              <article className="rounded-2xl border border-white/10 bg-slate-900 p-5">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white">Vet Workspace</h2>
                    <p className="text-sm text-slate-300">Signed in as {currentVet.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentVet(null)}
                    className="rounded-md bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Sign Out
                  </button>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950 p-4 mb-4">
                  <p className="text-cyan-200 font-semibold mb-1">
                    {practices.find((practice) => practice.id === currentVet.practiceId)?.name}
                  </p>
                  <p className="text-sm text-slate-300">{currentVet.name}</p>
                  <p className="text-sm text-slate-400">{currentVet.phone}</p>
                </div>

                <h3 className="text-lg font-semibold text-white mb-3">Your PDF Reports</h3>
                <div className="space-y-3">
                  {vetRecords.length === 0 && (
                    <p className="text-sm text-slate-400">
                      No reports available yet. Lab uploads will appear here automatically.
                    </p>
                  )}

                  {vetRecords.map((record) => (
                    <div
                      key={record.id}
                      className="rounded-xl border border-white/10 bg-slate-950 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-white text-sm">{record.title}</p>
                        <p className="text-xs text-slate-400">
                          {formatPrettyDate(record.fileDate)} • {record.fileName}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={record.href}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-900 flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View
                        </a>
                        <a
                          href={record.href}
                          download={record.fileName}
                          className="rounded-md bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                <article className="rounded-2xl border border-white/10 bg-slate-900 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <LogIn className="w-5 h-5 text-cyan-300" />
                    <h2 className="text-xl font-semibold text-white">Vet Login</h2>
                  </div>
                  <form onSubmit={handleVetLogin} className="space-y-3">
                    <input
                      type="email"
                      placeholder="Email"
                      value={vetEmail}
                      onChange={(event) => setVetEmail(event.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                    <input
                      type="password"
                      placeholder="Password"
                      value={vetPassword}
                      onChange={(event) => setVetPassword(event.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-cyan-300 transition-colors"
                    >
                      Login
                    </button>
                  </form>
                  {vetError && <p className="text-rose-300 text-sm mt-3">{vetError}</p>}
                  <p className="text-xs text-slate-400 mt-4">
                    Demo login: results@redstarvet.com / VetPortal!2026
                  </p>
                </article>

                <article className="rounded-2xl border border-white/10 bg-slate-900 p-5">
                  <h2 className="text-xl font-semibold text-white mb-3">New Vet Registration</h2>
                  <p className="text-sm text-slate-300 mb-4">
                    Registration has moved to a dedicated form modeled after your existing client registration document.
                  </p>
                  <Link
                    href="/register"
                    className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-400 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-300 transition-colors"
                  >
                    Open Registration Form
                  </Link>
                </article>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
