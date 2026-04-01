"use client";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Rental {
  id: number;
  tenantName: string;
  tenantEmail: string;
  tenantPhone: string;
  company: string;
  startDate: string;
  endDate: string;
  status: string;
  notes: string;
  office: { id: number; name: string; type: string };
}

interface Office {
  id: number;
  name: string;
  type: string;
  number: number;
  rentals: { id: number; tenantName: string; endDate: string }[];
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "rentals">("overview");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/admin/login");
  }, [status, router]);

  useEffect(() => {
    if (session) {
      Promise.all([
        fetch("/api/rentals").then((r) => r.json()),
        fetch("/api/offices").then((r) => r.json()),
      ]).then(([r, o]) => {
        setRentals(r);
        setOffices(o);
        setLoading(false);
      });
    }
  }, [session]);

  async function handleDelete(id: number) {
    await fetch(`/api/rentals/${id}`, { method: "DELETE" });
    setRentals((prev) => prev.filter((r) => r.id !== id));
    setDeleteId(null);
  }

  async function handleStatusChange(id: number, newStatus: string) {
    await fetch(`/api/rentals/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setRentals((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!session) return null;

  const totalOffices = offices.length;
  const occupiedOffices = offices.filter((o) => o.rentals.length > 0).length;
  const activeRentals = rentals.filter((r) => r.status === "active").length;
  const expiringRentals = rentals.filter((r) => {
    if (r.status !== "active") return false;
    const days = Math.ceil((new Date(r.endDate).getTime() - Date.now()) / 86400000);
    return days <= 7 && days >= 0;
  }).length;

  const filteredRentals = statusFilter === "all"
    ? rentals
    : rentals.filter((r) => r.status === statusFilter);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#0057B8] to-[#003D82] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Tech Park Prishtina</h1>
                <p className="text-blue-200 text-xs">Admin Panel</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/" className="text-blue-200 hover:text-white text-sm transition-colors">
                Public View
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/admin/login" })}
                className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-sm transition-colors border border-white/20"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Offices", value: totalOffices, color: "text-[#0057B8]" },
            { label: "Occupied", value: occupiedOffices, color: "text-red-500" },
            { label: "Available", value: totalOffices - occupiedOffices, color: "text-green-500" },
            { label: "Expiring in 7 days", value: expiringRentals, color: "text-orange-500" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-gray-500 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-white rounded-xl p-1 shadow-sm border border-gray-100 w-fit">
          {(["overview", "rentals"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                tab === t ? "bg-[#0057B8] text-white" : "text-gray-600 hover:text-[#0057B8]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="space-y-6">
            {["Byte Box", "Spaceship", "Tech Lab"].map((type) => {
              const typeOffices = offices.filter((o) => o.type === type);
              return (
                <div key={type} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    {type}
                    <span className="text-xs text-gray-400 font-normal">
                      ({typeOffices.filter((o) => o.rentals.length === 0).length} free / {typeOffices.length} total)
                    </span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {typeOffices.map((office) => {
                      const rental = office.rentals[0];
                      const daysLeft = rental
                        ? Math.ceil((new Date(rental.endDate).getTime() - Date.now()) / 86400000)
                        : null;
                      return (
                        <div
                          key={office.id}
                          className={`rounded-xl border-2 p-3 ${
                            rental ? "border-red-200 bg-red-50" : "border-gray-200 bg-gray-50"
                          }`}
                        >
                          <div className="text-xs font-semibold text-gray-500 uppercase">{office.name}</div>
                          {rental ? (
                            <>
                              <div className="text-xs text-gray-700 mt-1 truncate">{rental.tenantName}</div>
                              <div className={`text-xs mt-1 font-medium ${daysLeft !== null && daysLeft <= 7 ? "text-orange-600" : "text-gray-400"}`}>
                                {daysLeft !== null && daysLeft >= 0 ? `${daysLeft}d` : "Expired"}
                              </div>
                            </>
                          ) : (
                            <div className="text-xs text-green-600 mt-1 font-medium">Available</div>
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

        {tab === "rentals" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2">
                {["all", "active", "expired", "terminated"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                      statusFilter === f
                        ? "bg-[#0057B8] text-white"
                        : "bg-white text-gray-600 border border-gray-200 hover:border-[#0057B8]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <Link
                href="/admin/rentals/new"
                className="bg-[#0057B8] hover:bg-[#003D82] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Rental
              </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Office</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Tenant</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Company</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Period</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Status</th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredRentals.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-gray-400">
                        No rentals found
                      </td>
                    </tr>
                  ) : (
                    filteredRentals.map((rental) => {
                      const daysLeft = Math.ceil(
                        (new Date(rental.endDate).getTime() - Date.now()) / 86400000
                      );
                      return (
                        <tr key={rental.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-800">{rental.office.name}</td>
                          <td className="px-4 py-3">
                            <div className="text-gray-800">{rental.tenantName}</div>
                            <div className="text-gray-400 text-xs">{rental.tenantEmail}</div>
                          </td>
                          <td className="px-4 py-3 text-gray-600">{rental.company || "—"}</td>
                          <td className="px-4 py-3">
                            <div className="text-gray-600">
                              {new Date(rental.startDate).toLocaleDateString("en-GB")} →
                            </div>
                            <div className={`text-xs font-medium ${
                              rental.status === "active" && daysLeft <= 7 && daysLeft >= 0
                                ? "text-orange-600"
                                : rental.status === "active" && daysLeft < 0
                                ? "text-red-600"
                                : "text-gray-500"
                            }`}>
                              {new Date(rental.endDate).toLocaleDateString("en-GB")}
                              {rental.status === "active" && (
                                <span className="ml-1">
                                  ({daysLeft >= 0 ? `${daysLeft}d left` : "expired"})
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={rental.status}
                              onChange={(e) => handleStatusChange(rental.id, e.target.value)}
                              className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${
                                rental.status === "active"
                                  ? "bg-green-100 text-green-800"
                                  : rental.status === "expired"
                                  ? "bg-gray-100 text-gray-600"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              <option value="active">Active</option>
                              <option value="expired">Expired</option>
                              <option value="terminated">Terminated</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                href={`/admin/rentals/${rental.id}`}
                                className="text-[#0057B8] hover:text-[#003D82] text-xs font-medium"
                              >
                                Edit
                              </Link>
                              <button
                                onClick={() => setDeleteId(rental.id)}
                                className="text-red-500 hover:text-red-700 text-xs font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Rental</h3>
            <p className="text-gray-600 text-sm mb-6">
              Are you sure? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
