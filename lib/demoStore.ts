import { createHash } from "node:crypto";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type DemoPractice = {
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

export type DemoDocument = {
  id: number;
  practiceId: number;
  title: string;
  fileName: string;
  fileDate: string;
  uploadedAt: string;
  uploadedBy: string;
  href: string;
};

export type DemoVetUser = {
  id: number;
  practiceId: number;
  name: string;
  phone: string;
  email: string;
  passwordHash: string;
};

export type DemoRegistration = {
  id: number;
  createdAt: string;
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

const dataDir = path.join(process.cwd(), "data");
const practicesFile = path.join(dataDir, "demo-practices.json");
const documentsFile = path.join(dataDir, "demo-documents.json");
const vetsFile = path.join(dataDir, "demo-vets.json");
const registrationsFile = path.join(dataDir, "demo-registrations.json");

const hashPassword = (value: string) =>
  createHash("sha256").update(value).digest("hex");

const defaultPractices: DemoPractice[] = [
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
  {
    id: 149,
    name: "Village Vet Care",
    address: "44 West Main Street",
    city: "New Albany",
    state: "OH",
    zip: "43054",
    phone: "740-927-4159",
    contactName: "Lindsey Rice",
    contactEmail: "villagevetcare@aol.com",
  },
  {
    id: 519,
    name: "Cuyahoga Falls Veterinary Clinic",
    address: "3303 State Road",
    city: "Cuyahoga Falls",
    state: "OH",
    zip: "44223",
    phone: "330-929-3223",
    contactName: "Terri Slezak",
    contactEmail: "tfpclabs@gmail.com",
  },
];

const defaultDocuments: DemoDocument[] = [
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

const defaultVets: DemoVetUser[] = [
  {
    id: 1,
    practiceId: 178,
    name: "Tricia Pugh",
    phone: "330-871-8013",
    email: "results@redstarvet.com",
    passwordHash: hashPassword("VetPortal!2026"),
  },
];

async function ensureFile(filePath: string, seed: unknown) {
  try {
    await access(filePath);
  } catch {
    await writeFile(filePath, JSON.stringify(seed, null, 2), "utf8");
  }
}

async function ensureStore() {
  await mkdir(dataDir, { recursive: true });
  await ensureFile(practicesFile, defaultPractices);
  await ensureFile(documentsFile, defaultDocuments);
  await ensureFile(vetsFile, defaultVets);
  await ensureFile(registrationsFile, []);
}

async function readJson<T>(filePath: string): Promise<T> {
  await ensureStore();
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJson(filePath: string, data: unknown) {
  await ensureStore();
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

export async function getDemoPractices() {
  return readJson<DemoPractice[]>(practicesFile);
}

export async function getDemoDocuments() {
  return readJson<DemoDocument[]>(documentsFile);
}

export async function getDemoDocumentsForPractice(practiceId: number) {
  const docs = await getDemoDocuments();
  return docs
    .filter((doc) => doc.practiceId === practiceId)
    .sort((a, b) => b.fileDate.localeCompare(a.fileDate));
}

export async function addDemoDocuments(newDocs: Omit<DemoDocument, "id">[]) {
  const current = await getDemoDocuments();
  let nextId = current.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const created = newDocs.map((doc) => ({ ...doc, id: nextId++ }));
  await writeJson(documentsFile, [...created, ...current]);
  return created;
}

export async function getDemoVetByEmail(email: string) {
  const users = await readJson<DemoVetUser[]>(vetsFile);
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function registerDemoVetUser(input: {
  practiceId: number;
  name: string;
  phone: string;
  email: string;
  password: string;
}) {
  const users = await readJson<DemoVetUser[]>(vetsFile);
  const exists = users.some((user) => user.email.toLowerCase() === input.email.toLowerCase());
  if (exists) {
    const error = new Error("Email already exists");
    (error as Error & { code?: string }).code = "ER_DUP_ENTRY";
    throw error;
  }

  const nextId = users.reduce((max, user) => Math.max(max, user.id), 0) + 1;
  const created: DemoVetUser = {
    id: nextId,
    practiceId: input.practiceId,
    name: input.name,
    phone: input.phone,
    email: input.email.toLowerCase(),
    passwordHash: hashPassword(input.password),
  };

  await writeJson(vetsFile, [...users, created]);
  return created;
}

export async function addDemoRegistration(
  input: Omit<DemoRegistration, "id" | "createdAt">
) {
  const registrations = await readJson<DemoRegistration[]>(registrationsFile);
  const nextId = registrations.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const created: DemoRegistration = {
    id: nextId,
    createdAt: new Date().toISOString(),
    ...input,
  };
  await writeJson(registrationsFile, [created, ...registrations]);
  return created;
}

export function hashDemoPassword(value: string) {
  return hashPassword(value);
}
