import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ResultSetHeader } from "mysql2";
import {
  addDemoDocuments,
  getDemoDocumentsForPractice,
} from "@/lib/demoStore";
import { getPool, query } from "@/lib/mysql";

type DocumentRow = {
  id: number;
  practiceId: number;
  title: string;
  fileName: string;
  fileDate: string;
  uploadedAt: string;
  uploadedBy: string;
  href: string;
};

type RawDocumentRow = {
  id: number;
  practiceId: number;
  fileName: string;
  fileDate: string;
  uploadedAt: string;
  documentPath: string;
};

const toTitle = (fileName: string) => fileName.replace(/\.pdf$/i, "");
const useDemoMode = process.env.DEMO_MODE !== "false";

export async function GET(request: NextRequest) {
  const practiceId = Number(request.nextUrl.searchParams.get("practiceId"));

  if (!Number.isInteger(practiceId) || practiceId <= 0) {
    return NextResponse.json({ error: "practiceId is required" }, { status: 400 });
  }

  if (useDemoMode) {
    const documents = await getDemoDocumentsForPractice(practiceId);
    return NextResponse.json({ documents, mode: "demo" });
  }

  try {
    const rows = await query<RawDocumentRow[]>(
      `SELECT
          Id AS id,
          HospitalId AS practiceId,
          FileName AS fileName,
          FileDate AS fileDate,
          CreateDate AS uploadedAt,
          Document AS documentPath
       FROM documents
       WHERE HospitalId = ?
       ORDER BY FileDate DESC, CreateDate DESC
       LIMIT 500`,
      [practiceId]
    );

    const documents: DocumentRow[] = rows.map((row) => {
      const docPath = String(row.documentPath || "").replace(/^\/+/, "");
      return {
        id: Number(row.id),
        practiceId: Number(row.practiceId),
        title: toTitle(String(row.fileName)),
        fileName: String(row.fileName),
        fileDate: String(row.fileDate).slice(0, 10),
        uploadedAt: String(row.uploadedAt),
        uploadedBy: "Lab Team",
        href: `/${docPath}`,
      };
    });

    return NextResponse.json({ documents, mode: "database" });
  } catch {
    const documents = await getDemoDocumentsForPractice(practiceId);
    return NextResponse.json({ documents, mode: "demo", error: "Database unavailable" });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const practiceId = Number(formData.get("practiceId"));
    const title = String(formData.get("title") || "").trim();
    const uploadedBy = String(formData.get("uploadedBy") || "Lab Employee");
    const files = formData.getAll("files").filter((item): item is File => item instanceof File);

    if (!Number.isInteger(practiceId) || practiceId <= 0) {
      return NextResponse.json({ error: "practiceId is required" }, { status: 400 });
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const pendingRows: Omit<DocumentRow, "id">[] = [];
    const db = getPool();

    for (const file of files) {
      if (file.type !== "application/pdf") {
        continue;
      }

      const safeOriginal = file.name.replace(/[^A-Za-z0-9._-]/g, "_");
      const storedName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeOriginal}`;
      const relativePath = `uploads/${storedName}`;
      const absolutePath = path.join(uploadDir, storedName);
      const bytes = await file.arrayBuffer();
      await writeFile(absolutePath, Buffer.from(bytes));

      const fileDate = new Date().toISOString().slice(0, 10);
      const displayName = safeOriginal;

      pendingRows.push({
        practiceId,
        title: title || toTitle(displayName),
        fileName: displayName,
        fileDate,
        uploadedAt: new Date().toISOString(),
        uploadedBy,
        href: `/${relativePath}`,
      });
    }

    if (pendingRows.length === 0) {
      return NextResponse.json({ error: "Only PDF files are allowed" }, { status: 400 });
    }

    if (useDemoMode) {
      const created = await addDemoDocuments(pendingRows);
      return NextResponse.json({ created, mode: "demo" });
    }

    const created: DocumentRow[] = [];
    for (const row of pendingRows) {
      let insertedId = Date.now();
      if (db) {
        try {
          const insertResult = await query<ResultSetHeader>(
            `INSERT INTO documents (Document, HospitalId, FileName, FileDate, isRead)
             VALUES (?, ?, ?, ?, 0)`,
            [row.href.replace(/^\//, ""), row.practiceId, row.fileName, row.fileDate]
          );
          insertedId = Number(insertResult.insertId || insertedId);
        } catch {
          // fallback below
        }
      }

      created.push({ ...row, id: insertedId });
    }

    if (created.length === 0) {
      const demoCreated = await addDemoDocuments(pendingRows);
      return NextResponse.json({ created: demoCreated, mode: "demo" });
    }

    return NextResponse.json({ created, mode: "database" });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
