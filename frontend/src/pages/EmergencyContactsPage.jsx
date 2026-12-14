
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
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { contactsService } from "../services/contactsService";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsPillarImg, CARD_POSITIONS } from "../assets/pillarImages";
import ModuleArtworkCard from "../components/ModuleArtworkCard";
import { extractDialablePhone } from "../utils/phoneUtils";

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
      headerImage={contactsPillarImg}
    >
      <div className="space-y-6">
        <div className="bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 rounded-2xl p-4 flex items-start gap-3 text-sm text-navy-800 dark:text-slate-200">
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
          <div className="bg-navy-900 text-white rounded-2xl p-4 text-sm flex items-center justify-between gap-4">
            <span>{testBanner}</span>
            <button
              onClick={() => setTestBanner("")}
              className="text-xs px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25"
            >
              {t?.aiDismiss || "Dismiss"}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add or Edit Contact Form */}
          <ModuleArtworkCard
            image={contactsPillarImg}
            imagePosition="object-center"
            scrimVariant="deep"
            className="lg:col-span-5 p-6 h-fit"
          >
            <form onSubmit={handleAdd} className="space-y-4">
              <h2 className="font-bold text-lg text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-200" />
                {editingId
                  ? t?.contactsEditTitle || "Edit Trusted Contact"
                  : t?.contactsAddTitle || "Add Trusted Contact"}
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-white/20 bg-navy-950/75 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-white/20 bg-navy-950/75 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-white/20 bg-navy-950/75 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-60"
                />
                <p className="text-[11px] text-slate-300 mt-1">
                  Enables one-tap Call, SMS, and WhatsApp in Emergency SOS.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-white/20 bg-navy-950/75 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:opacity-60"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isOffline}
                  checked={form.isPrimary}
                  onChange={(e) =>
                    setForm({ ...form, isPrimary: e.target.checked })
                  }
                  className="rounded text-brand-500 focus:ring-brand-400"
                />
                {t?.contactsSetPrimary || "Set as primary trusted contact"}
              </label>

              <button
                type="submit"
                disabled={saving || loadingContacts || isOffline}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-sm font-semibold shadow-sm transition"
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
                  className="w-full py-2.5 rounded-xl border border-white/20 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition"
                >
                  <X className="w-4 h-4 inline me-1" />
                  {t?.contactsCancelEdit || "Cancel Editing"}
                </button>
              )}
            </form>
          </ModuleArtworkCard>

          {/* Contact List */}
          <div className="lg:col-span-7 space-y-4">
            {loadingContacts ? (
              <ModuleArtworkCard
                image={contactsPillarImg}
                scrimVariant="deep"
                className="p-8 text-center"
              >
                <p className="text-slate-200 text-sm">
                  {t?.sosLocating || "Loading..."}
                </p>
              </ModuleArtworkCard>
            ) : contacts.length === 0 ? (
              <ModuleArtworkCard
                image={contactsPillarImg}
                scrimVariant="deep"
                className="p-8 text-center"
              >
                <p className="text-slate-200 text-sm">
                  {t?.contactsEmpty ||
                    "No contacts added yet. Use the form to add a trusted person."}
                </p>
              </ModuleArtworkCard>
            ) : (
              contacts.map((contact, index) => (
                <ModuleArtworkCard
                  key={contact.id}
                  image={contactsPillarImg}
                  imagePosition={CARD_POSITIONS[index % CARD_POSITIONS.length]}
                  scrimVariant="standard"
                  interactive
                  className="p-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-base text-white">
                          {contact.name}
                        </h3>

                        {contact.isPrimary && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                            <span aria-hidden="true" className="text-white/30">
                              ·
                            </span>
                            <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                            {t?.contactsPrimaryBadge || "Primary"}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-brand-200 font-medium mt-0.5">
                        {contact.relationship}
                      </p>

                      {contact.phoneNote && (
                        <p className="text-xs text-slate-200 mt-1 tabular-nums">
                          {contact.phoneNote}
                        </p>
                      )}

                      {contact.email && (
                        <p className="text-xs text-slate-300">
                          {contact.email}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {extractDialablePhone(contact.phoneNote) && (
                        <a
                          href={`tel:${extractDialablePhone(contact.phoneNote)}`}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-400/40 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition"
                          title={`Call ${contact.name}`}
                        >
                          <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                          {t?.sosCallLabel || "Call"}
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleQuickCheckInNotice(contact)}
                        className="px-3 py-1.5 rounded-lg bg-white/15 backdrop-blur-md border border-white/20 hover:bg-brand-600/80 text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition"
                      >
                        <BellRing className="w-3.5 h-3.5" />
                        {t?.contactsQuickCheckIn || "Quick Check-In"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(contact)}
                        disabled={isOffline}
                        className="p-2 rounded-lg border border-white/20 bg-white/10 backdrop-blur-md text-slate-100 hover:bg-white/20 hover:text-white disabled:opacity-40 transition"
                        title={t?.contactsEditTitle || "Edit contact"}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {!contact.isPrimary && (
                        <button
                          type="button"
                          onClick={() => handlePrimary(contact.id)}
                          disabled={saving || isOffline}
                          className="p-2 rounded-lg border border-white/20 bg-white/10 backdrop-blur-md text-slate-100 hover:bg-white/20 hover:text-amber-300 disabled:opacity-40 transition"
                          title={t?.contactsSetPrimary || "Make primary"}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeleteId(contact.id)}
                        disabled={saving || isOffline}
                        className="p-2 rounded-lg border border-white/20 bg-white/10 backdrop-blur-md text-slate-100 hover:border-rose-400/60 hover:bg-rose-500/25 hover:text-rose-200 disabled:opacity-40 transition"
                        title={t?.contactsYesDelete || "Delete contact"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Delete Confirmation */}
                  {deleteId === contact.id && (
                    <div className="mt-4 w-full bg-rose-950/75 backdrop-blur-md border border-rose-400/40 rounded-xl p-4">
                      <p className="text-sm text-rose-100 font-semibold mb-3">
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
                          className="px-4 py-2 rounded-lg border border-white/20 bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition"
                        >
                          {t?.contactsCancel || "Cancel"}
                        </button>
                      </div>
                    </div>
                  )}
                </ModuleArtworkCard>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
