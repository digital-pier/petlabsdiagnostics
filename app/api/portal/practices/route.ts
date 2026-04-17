import { NextResponse } from "next/server";
import { getDemoPractices } from "@/lib/demoStore";
import { query } from "@/lib/mysql";

type PracticeRow = {
  id: number;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  phone: string | null;
  contactName: string | null;
  contactEmail: string | null;
};

const useDemoMode = process.env.DEMO_MODE !== "false";

export async function GET() {
  if (useDemoMode) {
    const practices = await getDemoPractices();
    return NextResponse.json({ practices, mode: "demo" });
  }

  try {
    const rows = await query<PracticeRow[]>(
      `SELECT
          h.hospital_id AS id,
          h.hospital_name AS name,
          h.address,
          h.city,
          h.state,
          h.zip,
          h.phone,
          MIN(TRIM(CONCAT(COALESCE(c.fname, ''), ' ', COALESCE(c.lname, '')))) AS contactName,
          MIN(c.email) AS contactEmail
       FROM hospital h
       LEFT JOIN client c
         ON c.hospital_id = h.hospital_id
        AND c.isActive = 1
       WHERE h.isActive = 1
       GROUP BY h.hospital_id, h.hospital_name, h.address, h.city, h.state, h.zip, h.phone
       ORDER BY h.hospital_name ASC
       LIMIT 1000`
    );

    return NextResponse.json({ practices: rows, mode: "database" });
  } catch {
    const practices = await getDemoPractices();
    return NextResponse.json({ practices, mode: "demo", error: "Database unavailable" });
  }
}
