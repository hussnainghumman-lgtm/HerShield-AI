import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  X,
  MapPin,
  Copy,
  Check,
  Users,
  Share2,
  Mail,
  MessageSquare,
  ExternalLink,
  Radio,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";

const DEFAULT_SOS_TEXT =
  "SOS! I need help right now. Please check my location and contact me immediately.";

function extractDialablePhone(phoneNote) {
  if (typeof phoneNote !== "string") return "";
  const cleaned = phoneNote.replace(/[^\d+]/g, "");
  const digitsOnly = cleaned.replace(/\D/g, "");
  return digitsOnly.length >= 5 ? cleaned : "";
}

export default function SOSButton() {
  const { user } = useAuth();
  const { currentRegion } = useRegion() || {};

  const [active, setActive] = useState(false);
  const [sosText, setSosText] = useState(DEFAULT_SOS_TEXT);
  const [localCoords, setLocalCoords] = useState(null);
  const [locStatus, setLocStatus] = useState("");
  const [capturingLoc, setCapturingLoc] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");
  const [activatedAt, setActivatedAt] = useState("");

  const [liveSession, setLiveSession] = useState(null);
  const [creatingLiveShare, setCreatingLiveShare] = useState(false);

  const watchIdRef = useRef(null);
  const liveSessionRef = useRef(null);
  const creatingLiveRef = useRef(false);
  const activeRef = useRef(false);

  useEffect(() => {
    liveSessionRef.current = liveSession;
  }, [liveSession]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const selectedContact =
    contacts.find((c) => c.id === selectedContactId) || contacts[0] || null;

  useEffect(() => {
    if (!user?.uid) {
      setContacts([]);
      setSelectedContactId("");
      return;
    }

    let mounted = true;
    contactsService
      .getAll(user.uid)
      .then((list) => {
        if (!mounted || !Array.isArray(list)) return;
        const sorted = [...list].sort(
          (a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary))
        );
        setContacts(sorted);
        if (sorted.length > 0) {
          setSelectedContactId((prev) =>
            prev && sorted.some((c) => c.id === prev) ? prev : sorted[0].id
          );
        }
      })
      .catch(() => {
        // Ignore contact fetch failure in widget
      });

    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    const currentLive = liveSessionRef.current;
    if (currentLive?.sessionId && currentLive?.hostToken) {
      fetch(`/api/live-share/${currentLive.sessionId}/stop`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-host-token": currentLive.hostToken,
        },
        body: JSON.stringify({ hostToken: currentLive.hostToken }),
      }).catch(() => {
        // Ignore cleanup failure
      });
    }
    liveSessionRef.current = null;
    creatingLiveRef.current = false;
    setLiveSession(null);
  }, []);

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  const createOrUpdateLiveShare = useCallback(async (latNum, lngNum) => {
    if (!activeRef.current) return;

    const currentLive = liveSessionRef.current;
    if (currentLive?.sessionId && currentLive?.hostToken) {
      fetch(`/api/live-share/${currentLive.sessionId}/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-host-token": currentLive.hostToken,
        },
        body: JSON.stringify({
          lat: latNum,
          lng: lngNum,
          hostToken: currentLive.hostToken,
        }),
      }).catch(() => {
        // Ignore transient background GPS push errors
      });
      return;
    }

    if (creatingLiveRef.current) return;
    creatingLiveRef.current = true;
    setCreatingLiveShare(true);

    try {
      const response = await fetch("/api/live-share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: latNum,
          lng: lngNum,
          label: "Emergency SOS Alert",
          durationMinutes: 30,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (activeRef.current && response.ok && data.sharePath) {
        const sessionObj = {
          sessionId: data.sessionId,
          hostToken: data.hostToken,
          url: `${window.location.origin}${data.sharePath}`,
        };
        liveSessionRef.current = sessionObj;
        setLiveSession(sessionObj);
      }
    } catch {
      // Static Google Maps link still works even if live link fails
    } finally {
      creatingLiveRef.current = false;
      setCreatingLiveShare(false);
    }
  }, []);

  const startLocationTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setLocStatus("Geolocation is unavailable in this browser.");
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setCapturingLoc(true);
    setLocStatus("Detecting your current GPS location...");

    const handleCoords = (pos) => {
      const latNum = pos.coords.latitude;
      const lngNum = pos.coords.longitude;
      setLocalCoords({
        lat: latNum.toFixed(5),
        lng: lngNum.toFixed(5),
      });
      setLocStatus("Live location ready to send.");
      setCapturingLoc(false);
      createOrUpdateLiveShare(latNum, lngNum);
    };

    const handleFinalGeoError = (geoErr) => {
      if (geoErr?.code === 1) {
        setLocStatus(
          "Location permission is blocked by your browser or preview frame. Allow Location in the address bar (or open in a new tab), or send your SOS without coordinates."
        );
      } else {
        setLocStatus(
          "Could not read GPS on this device right now. Tap Retry GPS or send your SOS alert without coordinates."
        );
      }
      setCapturingLoc(false);
    };

    navigator.geolocation.getCurrentPosition(
      handleCoords,
      (firstErr) => {
        if (firstErr?.code === 1) {
          handleFinalGeoError(firstErr);
          return;
        }
        navigator.geolocation.getCurrentPosition(handleCoords, handleFinalGeoError, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 0,
      }
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      handleCoords,
      () => {
        // Keep last valid fix if watch fails transiently
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }, [createOrUpdateLiveShare]);

  const handleActivateSos = () => {
    setCopied(false);
    setShareFeedback("");
    setActivatedAt(new Date().toLocaleTimeString());
    activeRef.current = true;
    setActive(true);
    startLocationTracking();
  };

  const handleEndSos = () => {
    activeRef.current = false;
    setActive(false);
    setShareFeedback("");
    setCopied(false);
    setLocalCoords(null);
    setLocStatus("");
    stopTracking();
  };

  const mapUrl = localCoords
    ? `https://www.google.com/maps?q=${localCoords.lat},${localCoords.lng}`
    : "";

  const recipientPrefix = selectedContact
    ? `Hi ${selectedContact.name}, `
    : "";

  const cleanBodyText = sosText.trim() || DEFAULT_SOS_TEXT;
  const compiledMessage = localCoords
    ? `${recipientPrefix}${cleanBodyText}\nMy location: ${localCoords.lat}, ${localCoords.lng}\nMap link: ${mapUrl}${
        liveSession?.url ? `\nLive tracking (30 min): ${liveSession.url}` : ""
      }`
    : `${recipientPrefix}${cleanBodyText}`;

  const contactEmail =
    typeof selectedContact?.email === "string" &&
    selectedContact.email.includes("@")
      ? selectedContact.email.trim()
      : "";

  const contactPhone = extractDialablePhone(selectedContact?.phoneNote);
  const whatsappDigits = contactPhone ? contactPhone.replace(/\D/g, "") : "";

  const mailtoHref = contactEmail
    ? `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent(
        "SOS! I Need Help"
      )}&body=${encodeURIComponent(compiledMessage)}`
    : "";

  const smsHref = contactPhone
    ? `sms:${contactPhone}?body=${encodeURIComponent(compiledMessage)}`
    : `sms:?body=${encodeURIComponent(compiledMessage)}`;

  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(compiledMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(compiledMessage)}`;

  const canUseWebShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(compiledMessage);
      setCopied(true);
      setShareFeedback("SOS alert and location copied to clipboard.");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareFeedback("Clipboard is unavailable in this browser.");
    }
  };

  const handleNativeShare = async () => {
    if (!canUseWebShare) return;
    try {
      await navigator.share({
        title: "SOS! I Need Help",
        text: compiledMessage,
        ...(mapUrl ? { url: mapUrl } : {}),
      });
      setShareFeedback(
        selectedContact
          ? `Share sheet opened for ${selectedContact.name}.`
          : "Share sheet opened."
      );
    } catch (err) {
      if (err?.name !== "AbortError") {
        setShareFeedback("Could not open device share sheet.");
      }
    }
  };

  return (
    <div className="my-4 rounded-2xl border border-red-200 bg-white shadow-sm overflow-hidden">
      {/* Main SOS Bar */}
      <div className="px-5 py-4 bg-gradient-to-r from-red-50 via-white to-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-900">
              Emergency SOS
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Press SOS to immediately capture your GPS location and prepare an &ldquo;I need help&rdquo; alert to send to a trusted contact.
            </p>
          </div>
        </div>

        <div className="shrink-0">
          {!active ? (
            <button
              type="button"
              onClick={handleActivateSos}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-red-400"
            >
              SOS — I Need Help
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEndSos}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition"
            >
              <X className="w-3.5 h-3.5" />
              End SOS
            </button>
          )}
        </div>
      </div>

      {/* Active SOS Drawer */}
      {active && (
        <div className="px-5 py-4 border-t border-red-100 bg-slate-50 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-red-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              SOS Ready at {activatedAt}
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Tap Share, WhatsApp, SMS, or Email below to send immediately
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {/* Step 1: Trusted Contact */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <p className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brand-700" />
                Trusted Contact
              </p>
              {contacts.length > 0 ? (
                <div className="space-y-1.5">
                  <select
                    value={selectedContact?.id || ""}
                    onChange={(e) => setSelectedContactId(e.target.value)}
                    aria-label="Select trusted contact to alert"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.relationship})
                        {c.isPrimary ? " ★ Primary" : ""}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 truncate">
                    {contactEmail || contactPhone
                      ? [contactPhone, contactEmail].filter(Boolean).join(" • ")
                      : "No phone or email saved on this contact yet."}
                  </p>
                </div>
              ) : (
                <p className="text-slate-600">
                  {user
                    ? "No trusted contacts saved yet. You can still send via WhatsApp, SMS, Share, or Copy."
                    : "Sign in to pre-fill your trusted contact, or send directly via Share, WhatsApp, or SMS."}
                </p>
              )}
            </div>

            {/* Step 2: Live Location */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  Your Location
                </p>
                <button
                  type="button"
                  onClick={startLocationTracking}
                  disabled={capturingLoc}
                  className="text-[11px] font-semibold text-brand-700 hover:underline disabled:opacity-50"
                >
                  {capturingLoc
                    ? "Locating..."
                    : localCoords
                    ? "Refresh GPS"
                    : "Retry GPS"}
                </button>
              </div>
              {localCoords ? (
                <div className="space-y-1.5">
                  <p className="text-slate-700 font-medium tabular-nums">
                    {localCoords.lat}, {localCoords.lng}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline"
                    >
                      Open Map Pin
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {creatingLiveShare ? (
                      <span className="text-[11px] text-slate-500">
                        Creating live link...
                      </span>
                    ) : liveSession?.url ? (
                      <a
                        href={liveSession.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                      >
                        <Radio className="w-3 h-3" />
                        Live Track Active
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : (
                <p className="text-slate-600">
                  {locStatus || "Detecting your browser location..."}
                </p>
              )}
            </div>

            {/* Step 3: SOS Message & Send Options */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-navy-900">
                  SOS Message
                </p>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy Alert
                    </>
                  )}
                </button>
              </div>

              <textarea
                rows={2}
                value={sosText}
                onChange={(e) => setSosText(e.target.value)}
                aria-label="SOS message"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
              />

              <div className="flex flex-wrap gap-1.5">
                {canUseWebShare && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold transition"
                  >
                    <Share2 className="w-3 h-3" />
                    Share Now
                  </button>
                )}

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition"
                >
                  <MessageSquare className="w-3 h-3" />
                  WhatsApp
                </a>

                <a
                  href={smsHref}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-[11px] font-semibold transition"
                >
                  <MessageSquare className="w-3 h-3" />
                  SMS
                </a>

                {mailtoHref && (
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-[11px] font-semibold transition"
                  >
                    <Mail className="w-3 h-3" />
                    Email
                  </a>
                )}
              </div>

              {shareFeedback && (
                <p className="text-[11px] font-medium text-emerald-700">
                  {shareFeedback}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
            <span>
              In immediate danger{currentRegion ? ` (${currentRegion.label})` : ""}, call{" "}
              {currentRegion ? currentRegion.summary : "112 (EU), 999 (UK), or 911 (US/CA)"} directly.
            </span>
            <button
              type="button"
              onClick={handleEndSos}
              className="font-semibold text-navy-800 hover:text-red-700"
            >
              End SOS
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
