import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import Layout from "../components/Layout";
import { patients } from "../data/mockData";

export default function Patients() {
  const [query, setQuery] = useState("");

  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Layout title="Patients" subtitle="Search and view patient records">
      <div className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-2.5 w-full max-w-md mb-5">
        <Search size={16} className="text-ink-faint" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search patients by name..."
          className="bg-transparent text-sm outline-none w-full placeholder:text-ink-faint"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <Link
            key={p.id}
            href={`/patients/${p.id}`}
            className="bg-surface border border-border rounded-card shadow-card p-4 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary-light text-primary flex items-center justify-center text-sm font-semibold shrink-0">
                {p.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{p.name}</p>
                <p className="text-xs text-ink-faint">{p.age}y · {p.gender} · {p.bloodGroup}</p>
              </div>
            </div>
            <p className="text-xs text-ink-muted">
              <span className="font-medium text-ink">Condition:</span> {p.condition}
            </p>
            <p className="text-xs text-ink-faint mt-1">Last visit: {p.lastVisit}</p>
          </Link>
        ))}

        {filtered.length === 0 && (
          <p className="text-sm text-ink-faint col-span-full text-center py-10">
            No patients match "{query}".
          </p>
        )}
      </div>
    </Layout>
  );
}
