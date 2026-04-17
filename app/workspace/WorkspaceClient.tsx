"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Hospital = {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
};

type DocumentRow = {
  id: number;
  hospitalId: number;
  fileName: string;
  fileDate: string;
  isRead: boolean;
};

type WorkspaceClientProps = {
  hospitals: Hospital[];
  documents: DocumentRow[];
  initialHospitalId: number | null;
};

export default function WorkspaceClient({
  hospitals,
  documents,
  initialHospitalId,
}: WorkspaceClientProps) {
  const [selectedHospitalId, setSelectedHospitalId] = useState<number | null>(
    initialHospitalId
  );
  const [searchTerm, setSearchTerm] = useState("");

  const selectedHospital = useMemo(
    () => hospitals.find((hospital) => hospital.id === selectedHospitalId) ?? null,
    [hospitals, selectedHospitalId]
  );

  const filteredDocuments = useMemo(() => {
    if (!selectedHospitalId) {
      return [];
    }

    const normalizedSearch = searchTerm.trim().toLowerCase();
    return documents.filter((doc) => {
      if (doc.hospitalId !== selectedHospitalId) return false;
      if (!normalizedSearch) return true;
      return doc.fileName.toLowerCase().includes(normalizedSearch);
    });
  }, [documents, searchTerm, selectedHospitalId]);

  return (
    <div className="grid gap-10">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        {hospitals.length > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
            <label htmlFor="hospital-select" className="text-sm font-semibold text-slate-700">
              Select Location
            </label>
            <div className="flex items-center gap-3">
              <select
                id="hospital-select"
                value={selectedHospitalId ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  setSelectedHospitalId(value ? Number(value) : null);
                }}
                className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 shadow-sm focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              >
                <option value="">Select a location</option>
                {hospitals.map((hospital) => (
                  <option key={hospital.id} value={hospital.id}>
                    {hospital.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Go
              </button>
            </div>
          </div>
        )}

        {selectedHospital ? (
          <div className="bg-slate-900 text-white rounded-xl p-4 mb-6">
            <p className="text-sm uppercase tracking-widest text-cyan-400 mb-2">
              Active Location
            </p>
            <h2 className="text-xl font-bold">{selectedHospital.name}</h2>
            <p className="text-sm text-slate-300 mt-2">
              {selectedHospital.address}
              <br />
              {selectedHospital.city}, {selectedHospital.state} {selectedHospital.zip}
            </p>
          </div>
        ) : (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 mb-6 text-sm text-slate-600">
            Select a location to view available documents.
          </div>
        )}

        <div className="mb-6">
          <label htmlFor="searchTerm" className="text-sm font-semibold text-slate-700">
            Search Files
          </label>
          <input
            id="searchTerm"
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Enter file name"
            className="mt-2 w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 shadow-sm focus:ring-2 focus:ring-cyan-500 focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border border-slate-200">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">File Name</th>
                <th className="px-4 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocuments.map((doc, index) => (
                <tr
                  key={doc.id}
                  className={`border-t border-slate-200 ${
                    index % 2 === 1 ? "bg-amber-50" : "bg-white"
                  }`}
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/documents/${doc.id}`}
                      className={`hover:text-cyan-600 transition-colors ${
                        doc.isRead ? "text-slate-700" : "font-semibold text-slate-900"
                      }`}
                    >
                      {doc.fileName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{doc.fileDate}</td>
                </tr>
              ))}
              {filteredDocuments.length === 0 && (
                <tr>
                  <td
                    colSpan={2}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    No documents found for this location.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
