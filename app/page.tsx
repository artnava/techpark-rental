"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Office {
  id: number;
  name: string;
  type: string;
  number: number;
  rentals: {
    id: number;
    tenantName: string;
    company: string;
    endDate: string;
    status: string;
  }[];
}

const TYPE_COLORS: Record<string, string> = {
  "Byte Box": "bg-blue-50 border-blue-200",
  "Spaceship": "bg-indigo-50 border-indigo-200",
  "Tech Lab": "bg-sky-50 border-sky-200",
};

const TYPE_BADGE: Record<string, string> = {
  "Byte Box": "bg-blue-100 text-blue-800",
  "Spaceship": "bg-indigo-100 text-indigo-800",
  "Tech Lab": "bg-sky-100 text-sky-800",
};

const TYPE_SIZE: Record<string, string> = {
  "Byte Box": "30 m²",
  "Spaceship": "84 m²",
  "Tech Lab": "55 m²",
};

export default function Home() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/offices")
      .then((r) => r.json())
      .then((d) => { setOffices(d); setLoading(false); });
  }, []);

  const grouped = ["Byte Box", "Spaceship", "Tech Lab"].reduce((acc, type) => {
    acc[type] = offices.filter((o) => o.type === type);
    return acc;
  }, {} as Record<string, Office[]>);

  const total = offices.length;
  const occupied = offices.filter((o) => o.rentals.length > 0).length;
  const available = total - occupied;

  const filtered = filter === "all" ? offices : filter === "occupied"
    ? offices.filter((o) => o.rentals.length > 0)
    : offices.filter((o) => o.rentals.length === 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#0057B8] to-[#003D82] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Tech Park Prishtina</h1>
                <p className="text-blue-200 text-sm">Office Rental Portal</p>
              </div>
            </div>
            <Link
              href="/admin"
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-white/20"
            >
              Admin Panel
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
            <div className="text-3xl font-bold text-[#0057B8]">{total}</div>
            <div className="text-gray-500 text-sm mt-1">Total Offices</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
            <div className="text-3xl font-bold text-red-500">{occupied}</div>
            <div className="text-gray-500 text-sm mt-1">Occupied</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
            <div className="text-3xl font-bold text-green-500">{available}</div>
            <div className="text-gray-500 text-sm mt-1">Available</div>
          </div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6">
          {["all", "available", "occupied"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                filter === f
                  ? "bg-[#0057B8] text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-[#0057B8] hover:text-[#0057B8]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading offices...</div>
        ) : (
          <div className="space-y-8">
            {["Byte Box", "Spaceship", "Tech Lab"].map((type) => {
              const typeOffices = grouped[type]?.filter((o) =>
                filter === "all" ? true : filter === "occupied" ? o.rentals.length > 0 : o.rentals.length === 0
              );
              if (!typeOffices?.length) return null;
              return (
                <div key={type}>
                  <div className="flex items-center gap-3 mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">{type}</h2>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${TYPE_BADGE[type]}`}>
                      {TYPE_SIZE[type]}
                    </span>
                    <span className="text-gray-400 text-sm">
                      {typeOffices.filter((o) => o.rentals.length === 0).length} available
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {typeOffices.map((office) => {
                      const rental = office.rentals[0];
                      const isOccupied = !!rental;
                      const daysLeft = rental
                        ? Math.ceil((new Date(rental.endDate).getTime() - Date.now()) / 86400000)
                        : null;
                      return (
                        <div
                          key={office.id}
                          className={`rounded-xl border-2 p-4 transition-all ${
                            isOccupied
                              ? "border-red-200 bg-red-50"
                              : `${TYPE_COLORS[type]} hover:shadow-md cursor-default`
                          }`}
                        >
                          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                            {office.type} {office.number}
                          </div>
                          {isOccupied ? (
                            <>
                              <div className="text-sm font-semibold text-gray-800 truncate">
                                {rental.company || rental.tenantName}
                              </div>
                              <div className={`text-xs mt-2 font-medium ${daysLeft && daysLeft <= 7 ? "text-orange-600" : "text-gray-500"}`}>
                                {daysLeft !== null && daysLeft > 0
                                  ? `${daysLeft}d left`
                                  : daysLeft !== null && daysLeft <= 0
                                  ? "Expired"
                                  : ""}
                              </div>
                              <div className="mt-2 inline-block bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full font-medium">
                                Occupied
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="text-sm font-semibold text-green-700 mt-1">Available</div>
                              <div className="mt-2 inline-block bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium">
                                Free
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="mt-16 border-t border-gray-200 py-8 text-center text-gray-400 text-sm">
        <p>Tech Park Prishtina &mdash; STIKK</p>
        <p className="mt-1">Bërnicë e Poshtme, Pristina 10000, Kosovo &bull; techpark@stikk.org &bull; +383 48 21 05 55</p>
      </footer>
    </div>
  );
}
