
import React, { useState, useEffect } from "react";
import {
  UserPlus,
  Star,
  Trash2,
  Info,
  BellRing,
  Pencil,
  X,
  WifiOff,
  PhoneCall,
  Users,
  ShieldAlert,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { contactsService } from "../services/contactsService";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { extractDialablePhone } from "../utils/phoneUtils";

const CARD =
  "rounded-2xl bg-white dark:bg-slate-900/90 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]";
const INPUT =
  "w-full px-3.5 py-2.5 rounded-xl border border-violet-200 dark:border-white/15 bg-white dark:bg-navy-950/60 text-sm text-navy-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400 disabled:opacity-60";
const LABEL = "block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1";
const ICON_BTN =
  "p-2 rounded-lg border border-violet-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-600 dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-white/10 disabled:opacity-40 transition";
const initialsOf = (name) =>
  (name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "?";

const emptyForm = {
  name: "",
  relationship: "",
  phoneNote: "",
  email: "",
  isPrimary: false,
};

export default function EmergencyContactsPage() {
  const { user } = useAuth();
  const { t } = useRegion() || {};

  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [testBanner, setTestBanner] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [loadingContacts, setLoadingContacts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine === false : false
  );

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Load contacts belonging to the signed-in user.
  useEffect(() => {
    if (!user?.uid) {
      setContacts([]);
      setLoadingContacts(false);
      return;
    }

    let active = true;

    const loadContacts = async () => {
      setLoadingContacts(true);
      setError("");

      try {
        const savedContacts = await contactsService.getAll(user.uid);

        if (active) {
          setContacts(savedContacts);
        }
      } catch (err) {
        const snapshot = contactsService.getCachedSnapshot(user.uid);
        if (active && snapshot.contacts.length > 0) {
          setContacts(snapshot.contacts);
        } else if (active) {
          setError("Could not load contacts: " + err.message);
        }
      } finally {
        if (active) {
          setLoadingContacts(false);
        }
      }
    };

    loadContacts();

    return () => {
      active = false;
    };
  }, [user?.uid, isOffline]);

  // Add a new contact or update an existing contact.
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.relationship.trim()) return;

    if (!user?.uid) {
      setError("Please sign in before saving contacts.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      let updatedContacts;

      if (editingId) {
        updatedContacts = await contactsService.update(
          user.uid,
          editingId,
          form
        );
      } else {
        updatedContacts = await contactsService.add(user.uid, form);
      }

      setContacts(updatedContacts);
      setForm(emptyForm);
      setEditingId(null);
      setDeleteId(null);
    } catch (err) {
      setError("Could not save contact: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Load a contact into the form for editing.
  const handleEdit = (contact) => {
    setForm({
      name: contact.name || "",
      relationship: contact.relationship || "",
      phoneNote: contact.phoneNote || "",
      email: contact.email || "",
      isPrimary: Boolean(contact.isPrimary),
    });

    setEditingId(contact.id);
    setDeleteId(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel editing.
  const handleCancelEdit = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  // Confirm and delete a contact.
  const handleDelete = async (id) => {
    if (!user?.uid) return;

    setSaving(true);
    setError("");

    try {
      const updatedContacts = await contactsService.remove(user.uid, id);

      setContacts(updatedContacts);
      setDeleteId(null);

      if (editingId === id) {
        handleCancelEdit();
      }
    } catch (err) {
      setError("Could not delete contact: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Set a contact as primary.
  const handlePrimary = async (id) => {
    if (!user?.uid) return;

    setSaving(true);
    setError("");

    try {
      const updatedContacts = await contactsService.setPrimary(
        user.uid,
        id
      );

      setContacts(updatedContacts);
    } catch (err) {
      setError("Could not update primary contact: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickCheckInNotice = (contact) => {
    setTestBanner(
      `${contact.name} (${contact.relationship}) — ${t?.sosDispatchHint || "Use Emergency SOS on Home to alert via Share, WhatsApp, SMS, or Email."}`
    );
  };

  return (
    <DashboardLayout
      title={t?.contactsPageTitle || "Emergency & Trusted Contacts"}
      subtitle={
        t?.contactsPageSubtitle ||
        "Organize your trusted support circle so you can alert them quickly during an SOS check-in."
      }
      headerIcon={Users}
      headerTone="teal"
    >
      <div className="space-y-6">
        <div className="rounded-2xl bg-violet-50/80 dark:bg-white/5 ring-1 ring-violet-100 dark:ring-white/10 p-4 flex items-start gap-3 text-sm text-navy-800 dark:text-slate-200">
          <Info className="w-5 h-5 text-brand-700 dark:text-brand-300 shrink-0 mt-0.5" />
          <p>
            <strong>{t?.safetyNoticePrefix || "Safety Notice:"}</strong>{" "}
            {t?.safetyNoticeBody ||
              "HerShield AI does not place automatic emergency calls."}
          </p>
        </div>

        {isOffline && (
          <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 rounded-2xl p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
            <WifiOff className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
            <p>
              {t?.contactsOfflineNotice ||
                "Offline mode — showing your locally cached trusted contacts. Reconnect to add, edit, or delete contacts."}
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl p-4 text-sm text-red-700 dark:text-red-200">
            {error}
          </div>
        )}

        {testBanner && (
          <div className="rounded-2xl bg-sky-50 dark:bg-sky-500/10 ring-1 ring-sky-200 dark:ring-sky-400/30 text-sky-900 dark:text-sky-100 p-4 text-sm flex items-center justify-between gap-4">
            <span>{testBanner}</span>
            <button
              onClick={() => setTestBanner("")}
              className="text-xs font-semibold px-3 py-1 rounded-lg bg-white dark:bg-white/10 ring-1 ring-sky-200 dark:ring-white/15 hover:bg-sky-100"
            >
              {t?.aiDismiss || "Dismiss"}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add or Edit Contact Form */}
          <div className={`${CARD} lg:col-span-5 p-6 h-fit`}>
            <form onSubmit={handleAdd} className="space-y-4">
              <h2 className="font-bold text-lg text-navy-900 dark:text-white flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-200 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </span>
                {editingId
                  ? t?.contactsEditTitle || "Edit Trusted Contact"
                  : t?.contactsAddTitle || "Add Trusted Contact"}
              </h2>

              <div>
                <label className={LABEL}>
                  {t?.contactsFullName || "Full Name *"}
                </label>
                <input
                  type="text"
                  required
                  disabled={isOffline}
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Sarah Jenkins"
                  className={INPUT}
                />
              </div>

              <div>
                <label className={LABEL}>
                  {t?.contactsRelationship || "Relationship *"}
                </label>
                <input
                  type="text"
                  required
                  disabled={isOffline}
                  value={form.relationship}
                  onChange={(e) =>
                    setForm({ ...form, relationship: e.target.value })
                  }
                  placeholder="Sister, Friend..."
                  className={INPUT}
                />
              </div>

              <div>
                <label className={LABEL}>
                  {t?.contactsPhone || "Phone Number"}
                </label>
                <input
                  type="text"
                  disabled={isOffline}
                  value={form.phoneNote}
                  onChange={(e) =>
                    setForm({ ...form, phoneNote: e.target.value })
                  }
                  placeholder="+1 (555) 000-0000"
                  className={INPUT}
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {t?.contactsPhoneHint || "Enables one-tap Call, SMS, and WhatsApp in Emergency SOS."}
                </p>
              </div>

              <div>
                <label className={LABEL}>
                  {t?.emailLabel || "Email"}
                </label>
                <input
                  type="email"
                  disabled={isOffline}
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="contact@example.com"
                  className={INPUT}
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isOffline}
                  checked={form.isPrimary}
                  onChange={(e) =>
                    setForm({ ...form, isPrimary: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-violet-600"
                />
                {t?.contactsSetPrimary || "Set as primary trusted contact"}
              </label>

              <button
                type="submit"
                disabled={saving || loadingContacts || isOffline}
                className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-violet-500/25 transition"
              >
                {saving
                  ? t?.pcosSaving || "Saving..."
                  : editingId
                  ? t?.contactsUpdateBtn || "Update Contact"
                  : t?.contactsSaveBtn || "Save Contact"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="w-full py-2.5 rounded-xl border border-violet-200 dark:border-white/15 bg-white dark:bg-white/5 text-navy-900 dark:text-white text-sm font-semibold hover:bg-violet-50 dark:hover:bg-white/10 transition"
                >
                  <X className="w-4 h-4 inline me-1" />
                  {t?.contactsCancelEdit || "Cancel Editing"}
                </button>
              )}
            </form>
          </div>

          {/* Contact List */}
          <div className="lg:col-span-7 space-y-4">
            {loadingContacts ? (
              <div className={`${CARD} p-8 text-center text-sm text-slate-500 dark:text-slate-300`}>
                {t?.sosLocating || "Loading..."}
              </div>
            ) : contacts.length === 0 ? (
              <div className={`${CARD} p-8 text-center space-y-3`}>
                <span className="mx-auto w-14 h-14 rounded-full bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-200 flex items-center justify-center">
                  <Users className="w-7 h-7" />
                </span>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
                  {t?.contactsEmpty ||
                    "No contacts added yet. Use the form to add a trusted person."}
                </p>
              </div>
            ) : (
              contacts.map((contact) => (
                <div
                  key={contact.id}
                  className={`${CARD} p-5 transition hover:-translate-y-0.5 ${contact.isPrimary ? "ring-2 ring-amber-200 dark:ring-amber-400/40" : ""}`}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-full bg-gradient-to-br from-pink-200 to-violet-200 dark:from-pink-500/30 dark:to-violet-500/30 text-pink-900 dark:text-pink-100 text-sm font-bold flex items-center justify-center shrink-0">
                        {initialsOf(contact.name)}
                      </span>
                      <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-base text-navy-900 dark:text-white">
                          {contact.name}
                        </h3>

                        {contact.isPrimary && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 px-2 py-0.5 text-[11px] font-bold">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {t?.contactsPrimaryBadge || "Primary"}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-teal-700 dark:text-teal-300 font-semibold mt-0.5">
                        {contact.relationship}
                      </p>

                      {contact.phoneNote && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                          {contact.phoneNote}
                        </p>
                      )}

                      {contact.email && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {contact.email}
                        </p>
                      )}
                      {contact.isPrimary && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-700 dark:text-rose-300">
                          <ShieldAlert className="w-3 h-3" />
                          {t?.contactsPrimaryHint || "Ticked first in SOS and shown as Call on the SOS panel."}
                        </p>
                      )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-violet-100 dark:border-white/10">
                      {extractDialablePhone(contact.phoneNote) && (
                        <a
                          href={`tel:${extractDialablePhone(contact.phoneNote)}`}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm transition"
                          title={`Call ${contact.name}`}
                        >
                          <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                          {t?.sosCallLabel || "Call"}
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleQuickCheckInNotice(contact)}
                        className="px-3 py-1.5 rounded-lg border border-violet-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-violet-50 dark:hover:bg-white/10 text-violet-800 dark:text-violet-200 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition"
                      >
                        <BellRing className="w-3.5 h-3.5" />
                        {t?.contactsQuickCheckIn || "Quick Check-In"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(contact)}
                        disabled={isOffline}
                        className={ICON_BTN}
                        title={t?.contactsEditTitle || "Edit contact"}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {!contact.isPrimary && (
                        <button
                          type="button"
                          onClick={() => handlePrimary(contact.id)}
                          disabled={saving || isOffline}
                          className={`${ICON_BTN} hover:text-amber-600`}
                          title={t?.contactsSetPrimary || "Make primary"}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeleteId(contact.id)}
                        disabled={saving || isOffline}
                        className={`${ICON_BTN} hover:text-rose-600 hover:border-rose-300`}
                        title={t?.contactsYesDelete || "Delete contact"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Delete Confirmation */}
                  {deleteId === contact.id && (
                    <div className="mt-4 w-full rounded-xl bg-rose-50 dark:bg-rose-500/10 ring-1 ring-rose-200 dark:ring-rose-400/30 p-4">
                      <p className="text-sm text-rose-900 dark:text-rose-100 font-semibold mb-3">
                        {t?.contactsDeleteConfirm || "Are you sure you want to delete"}{" "}
                        {contact.name}?
                      </p>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(contact.id)}
                          disabled={saving || isOffline}
                          className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 disabled:opacity-50 transition"
                        >
                          {t?.contactsYesDelete || "Yes, Delete"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteId(null)}
                          className="px-4 py-2 rounded-lg border border-rose-200 dark:border-white/15 bg-white dark:bg-white/5 text-navy-900 dark:text-white text-xs font-semibold hover:bg-rose-50 dark:hover:bg-white/10 transition"
                        >
                          {t?.contactsCancel || "Cancel"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
