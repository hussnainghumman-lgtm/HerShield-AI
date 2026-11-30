import React, { useEffect, useMemo, useState } from "react";
import {
  Database,
  CheckCircle2,
  Search,
  UserPlus,
  RotateCcw,
  Download,
  Trash2,
  AlertCircle,
  Flame,
  RefreshCw,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import {
  getLiveFirestoreUserRecord,
  loadFirestoreDataset,
  syncDatasetToFirestore,
  deleteFirestoreDatasetRecord,
  mergeAndValidateDatasets,
} from "../services/userDatabaseService";

const AGE_GROUPS = ["18-24", "25-34", "35-44", "45-54", "55+"];
const SAFETY_STATUSES = ["Safe", "Check-In Scheduled"];
const MODULES = [
  "AI Safety Assistant",
  "Trusted Contacts",
  "Location & Nearby Help",
  "Education Hub",
  "Women's Health Hub",
];

const INITIAL_FORM = {
  name: "",
  email: "",
  city: "",
  ageGroup: "25-34",
  safetyStatus: "Safe",
  trustedContactsCount: 2,
  preferredModule: "AI Safety Assistant",
};

export default function UserDatabasePage() {
  const { user } = useAuth();

  const [serverRecords, setServerRecords] = useState([]);
  const [firestoreRecords, setFirestoreRecords] = useState([]);
  const [liveUserRecord, setLiveUserRecord] = useState(null);
  const [firestoreSyncedCount, setFirestoreSyncedCount] = useState(0);
  const [permissionNotice, setPermissionNotice] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [form, setForm] = useState(INITIAL_FORM);

  const loadDatabase = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/users-db");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load database.");
      const baseRecords = data.users || [];
      setServerRecords(baseRecords);

      if (user?.uid) {
        const [liveRec, fsRes] = await Promise.all([
          getLiveFirestoreUserRecord(user),
          loadFirestoreDataset(user.uid),
        ]);
        setLiveUserRecord(liveRec);
        setFirestoreRecords(fsRes.records || []);
        setFirestoreSyncedCount((fsRes.records || []).length);
        setPermissionNotice(Boolean(fsRes.permissionDenied));
      } else {
        setLiveUserRecord(null);
        setFirestoreRecords([]);
        setFirestoreSyncedCount(0);
        setPermissionNotice(false);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDatabase();
  }, [user?.uid]);

  const { users, quality } = useMemo(
    () =>
      mergeAndValidateDatasets({
        liveUserRecord,
        firestoreRecords,
        serverRecords,
      }),
    [liveUserRecord, firestoreRecords, serverRecords]
  );

  const cities = useMemo(() => {
    return ["All", ...Array.from(new Set(users.map((u) => u.city))).sort()];
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesCity = cityFilter === "All" || u.city === cityFilter;
      const matchesSource =
        sourceFilter === "All" || u.source === sourceFilter;
      const matchesSearch =
        !q ||
        u.id.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.preferredModule.toLowerCase().includes(q);
      return matchesCity && matchesSource && matchesSearch;
    });
  }, [users, search, cityFilter, sourceFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSyncToFirestore = async () => {
    if (!user?.uid) {
      setError("Please sign in first to sync the merged dataset to Firestore.");
      return;
    }
    setError("");
    setNotice("");
    setSyncing(true);

    const recordsToSync = users.filter((u) => !u.id.startsWith("FB-"));
    const result = await syncDatasetToFirestore(user.uid, recordsToSync);
    setSyncing(false);

    if (result.permissionDenied) {
      setPermissionNotice(true);
      setError(
        "Firestore Security Rules currently restrict writes outside your profile/contacts. See the optional rule snippet below if you want to store the 100-user dataset in Firestore."
      );
      return;
    }

    if (result.error) {
      setError(result.error);
      return;
    }

    const verifyRes = await loadFirestoreDataset(user.uid);
    if (verifyRes.permissionDenied) {
      setPermissionNotice(true);
      setError(
        "Records were written to Firestore, but Firestore's list-read rule blocked reading them back. Update the 'allow read' rule in Firebase Console as shown below."
      );
      return;
    }

    setPermissionNotice(false);
    const verifiedRecords = verifyRes.records || [];
    setFirestoreRecords(verifiedRecords);
    setFirestoreSyncedCount(verifiedRecords.length);
    setNotice(
      `Synced and verified ${verifiedRecords.length} records in the top-level Firestore "users" collection (USR-001 to USR-${String(verifiedRecords.length).padStart(3, "0")}).`
    );
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const emailNormalized = form.email.trim().toLowerCase();
      if (users.some((u) => u.email === emailNormalized)) {
        throw new Error(
          `Duplicate email rejected: "${emailNormalized}" already exists in the merged database.`
        );
      }

      const res = await fetch("/api/users-db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          trustedContactsCount: Number(form.trustedContactsCount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not add user record.");
      }

      setServerRecords(data.users);
      if (user?.uid && firestoreSyncedCount > 0) {
        const syncRes = await syncDatasetToFirestore(user.uid, [data.user]);
        if (!syncRes.permissionDenied && !syncRes.error) {
          setFirestoreRecords((prev) => [
            { ...data.user, source: "Firebase Firestore" },
            ...prev,
          ]);
          setFirestoreSyncedCount((c) => c + 1);
        }
      }

      setForm(INITIAL_FORM);
      setPage(1);
      setNotice(`Added validated user ${data.user.id} (${data.user.email}).`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (record) => {
    if (record.id.startsWith("FB-")) {
      setError(
        "Your live Firebase member profile is managed via Firebase Authentication and cannot be deleted from this table."
      );
      return;
    }

    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/users-db/${encodeURIComponent(record.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        setServerRecords(data.users);
      }
      if (user?.uid) {
        await deleteFirestoreDatasetRecord(user.uid, record.id);
        setFirestoreRecords((prev) => prev.filter((r) => r.id !== record.id));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReset = async () => {
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/users-db/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset database.");
      setServerRecords(data.users);
      setPage(1);
      setNotice("Seeded 100-user baseline reset cleanly.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "id",
      "name",
      "email",
      "city",
      "ageGroup",
      "safetyStatus",
      "trustedContactsCount",
      "preferredModule",
      "joinedAt",
      "source",
    ];
    const escapeCell = (val) => `"${String(val).replaceAll('"', '""')}"`;
    const rows = [
      headers.join(","),
      ...users.map((u) => headers.map((h) => escapeCell(u[h])).join(",")),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hershield_firestore_merged_users.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout
      title="User Database & Firestore Merge"
      subtitle="Combines your live Firebase Firestore profile & contacts with the validated 100-user dataset (0 duplicates, 0 missing values)."
    >
      {/* Data Quality Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Merged Users</p>
          <p className="text-2xl font-bold text-navy-900 mt-1">
            {quality?.totalUsers ?? users.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Duplicate Records</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {(quality?.duplicateIds ?? 0) + (quality?.duplicateEmails ?? 0)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Missing Values</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {quality?.missingValueCount ?? 0}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Completeness</p>
          <p className="text-2xl font-bold text-brand-700 mt-1 inline-flex items-center gap-1.5">
            {quality?.completenessPercent ?? 100}%
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </p>
        </div>
      </div>

      {/* Firebase Firestore Integration Status Banner */}
      <div className="bg-gradient-to-r from-navy-900 to-brand-800 text-white rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-200">
            <Flame className="w-4 h-4" />
            Firebase Firestore Integration (hershield-ai-80fbc)
          </div>
          <p className="text-sm font-bold">
            {user
              ? liveUserRecord
                ? `Live Firestore profile merged (${liveUserRecord.email}, ${liveUserRecord.trustedContactsCount} contacts)`
                : "Signed in with Firebase"
              : "Sign in to merge your live Firebase Firestore profile and sync records"}
          </p>
          <p className="text-xs text-slate-300">
            {user
              ? firestoreSyncedCount > 0
                ? `${firestoreSyncedCount} dataset records verified in the top-level Firestore "users" collection.`
                : `Signed-in UID: ${user.uid} — Click "Sync 100 Users to Firestore" to save all 100 records directly in the Firestore "users" collection.`
              : "Seeded records are merged cleanly with zero duplicate emails and zero missing fields."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncToFirestore}
          disabled={syncing || !user}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-900 hover:bg-slate-100 disabled:opacity-50 text-xs font-bold transition shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Syncing to Firestore..." : "Sync 100 Users to Firestore"}
        </button>
      </div>

      {permissionNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-2">
          <p className="font-semibold">
            Update Firestore Rules to allow USR-* dataset records in the top-level &ldquo;users&rdquo; collection
          </p>
          <p>
            Your current Firestore rules only allow each user to read/write their own UID document. To store the 100 <code>USR-*</code> records directly inside the top-level <code>users</code> collection while keeping real member profiles private, update <code>match /users/&#123;userId&#125;</code> in Firebase Console:
          </p>
          <pre className="bg-white border border-amber-200 rounded-lg p-2.5 overflow-x-auto text-[11px] font-mono text-navy-900">
{`allow read: if request.auth != null && (request.auth.uid == userId || resource.data.recordType == 'dataset');
allow write: if request.auth != null && (request.auth.uid == userId || (userId.matches('^USR-[0-9]+$') && request.resource.data.recordType == 'dataset'));`}
          </pre>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800 flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Add Validated User Form */}
      <form
        onSubmit={handleAddUser}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-brand-700" />
            Add User (Rejects Duplicates &amp; Missing Values)
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-navy-800 hover:bg-slate-50 transition"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-navy-800 hover:bg-slate-50 disabled:opacity-50 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset 100-User Seed
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full Name *"
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Unique Email *"
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <input
            type="text"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="City *"
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <select
            value={form.ageGroup}
            onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {AGE_GROUPS.map((g) => (
              <option key={g} value={g}>
                Age {g}
              </option>
            ))}
          </select>

          <select
            value={form.safetyStatus}
            onChange={(e) => setForm({ ...form, safetyStatus: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {SAFETY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            max={20}
            required
            value={form.trustedContactsCount}
            onChange={(e) =>
              setForm({ ...form, trustedContactsCount: e.target.value })
            }
            placeholder="Trusted Contacts *"
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />

          <select
            value={form.preferredModule}
            onChange={(e) =>
              setForm({ ...form, preferredModule: e.target.value })
            }
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white text-sm font-semibold transition"
          >
            {submitting ? "Validating..." : "Save Record"}
          </button>
        </div>
      </form>

      {/* Search & Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, name, email, city, or module..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Database className="w-4 h-4 text-brand-700" />
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="All">All Sources</option>
              <option value="Firebase Firestore">Firebase Firestore</option>
              <option value="Local Seed DB">Local Seed DB</option>
            </select>
            <select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Cities" : c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-navy-700 uppercase">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Age</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Contacts</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-500">
                    Loading merged database...
                  </td>
                </tr>
              ) : pagedUsers.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-500">
                    No matching user records found.
                  </td>
                </tr>
              ) : (
                pagedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono text-xs text-navy-800 whitespace-nowrap">
                      {u.id}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-navy-900 whitespace-nowrap">
                      {u.name}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                      {u.email}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.source === "Firebase Firestore"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {u.source}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                      {u.city}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                      {u.ageGroup}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          u.safetyStatus === "Safe"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-brand-50 text-brand-700"
                        }`}
                      >
                        {u.safetyStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {u.trustedContactsCount}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                      {u.preferredModule}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                      {u.joinedAt}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {!u.id.startsWith("FB-") && (
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Delete user record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Showing {pagedUsers.length} of {filteredUsers.length} matching records
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
