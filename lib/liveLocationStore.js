import crypto from "node:crypto";
import { parseCoordinates } from "./nearbyPlacesUtils.js";

function timingSafeMatch(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createLiveLocationStore({ defaultTtlMs = 15 * 60_000, maxSessions = 200 } = {}) {
  const sessions = new Map();

  const cleanupExpired = (now = Date.now()) => {
    for (const [id, session] of sessions.entries()) {
      if (now > session.expiresAt && session.subscribers.size === 0) {
        sessions.delete(id);
      }
    }
  };

  const serializePublic = (session) => ({
    sessionId: session.sessionId,
    label: session.label,
    active: session.active && Date.now() <= session.expiresAt,
    expiresAt: session.expiresAt,
    updatedAt: session.updatedAt,
    location: session.location,
  });

  const broadcast = (session, eventName, payload) => {
    const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of session.subscribers) {
      try {
        res.write(serialized);
      } catch {
        session.subscribers.delete(res);
      }
    }
  };

  return {
    startSession({ label = "Trusted Contact Live Check-In", ttlMinutes = 15, initialLat, initialLng } = {}) {
      cleanupExpired();
      if (sessions.size >= maxSessions) {
        const oldestKey = sessions.keys().next().value;
        if (oldestKey !== undefined) sessions.delete(oldestKey);
      }

      const safeMinutes = Math.min(60, Math.max(5, Number(ttlMinutes) || 15));
      const sessionId = crypto.randomBytes(8).toString("hex");
      const ownerToken = crypto.randomBytes(16).toString("hex");
      const shareToken = crypto.randomBytes(16).toString("hex");
      const now = Date.now();
      const coords = parseCoordinates(initialLat, initialLng);

      const session = {
        sessionId,
        ownerToken,
        shareToken,
        label: String(label || "Safety Check-In").trim().slice(0, 80),
        active: true,
        createdAt: now,
        updatedAt: coords ? now : null,
        expiresAt: now + Math.min(safeMinutes * 60_000, defaultTtlMs * 4),
        location: coords ? { lat: coords.lat, lng: coords.lng, accuracy: null } : null,
        subscribers: new Set(),
      };

      sessions.set(sessionId, session);
      return {
        sessionId,
        ownerToken,
        shareToken,
        expiresAt: session.expiresAt,
        sharePath: `/track/${sessionId}?token=${shareToken}`,
      };
    },

    updateLocation(sessionId, ownerToken, { lat, lng, accuracy = null } = {}) {
      const session = sessions.get(sessionId);
      if (!session || !timingSafeMatch(session.ownerToken, ownerToken)) {
        return { error: "unauthorized", status: 403 };
      }
      if (!session.active || Date.now() > session.expiresAt) {
        session.active = false;
        return { error: "expired", status: 410 };
      }
      const coords = parseCoordinates(lat, lng);
      if (!coords) {
        return { error: "invalid_coords", status: 400 };
      }

      const safeAcc = Number.isFinite(Number(accuracy)) ? Math.round(Number(accuracy)) : null;
      session.location = { lat: coords.lat, lng: coords.lng, accuracy: safeAcc };
      session.updatedAt = Date.now();

      const snapshot = serializePublic(session);
      broadcast(session, "location:update", snapshot);
      return { snapshot };
    },

    stopSession(sessionId, ownerToken) {
      const session = sessions.get(sessionId);
      if (!session || !timingSafeMatch(session.ownerToken, ownerToken)) {
        return { error: "unauthorized", status: 403 };
      }
      session.active = false;
      session.updatedAt = Date.now();
      const snapshot = serializePublic(session);
      broadcast(session, "location:stopped", snapshot);
      return { snapshot };
    },

    subscribe(sessionId, shareToken, res) {
      const session = sessions.get(sessionId);
      if (!session || !timingSafeMatch(session.shareToken, shareToken)) {
        return { error: "unauthorized", status: 403 };
      }

      session.subscribers.add(res);
      res.write(`event: location:init\ndata: ${JSON.stringify(serializePublic(session))}\n\n`);

      return () => {
        session.subscribers.delete(res);
      };
    },

    getSnapshot(sessionId, shareToken) {
      const session = sessions.get(sessionId);
      if (!session || !timingSafeMatch(session.shareToken, shareToken)) {
        return null;
      }
      return serializePublic(session);
    },
  };
}
