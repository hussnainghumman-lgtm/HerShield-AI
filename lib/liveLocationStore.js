import crypto from "node:crypto";

function safeTokenMatch(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createLiveLocationStore({
  defaultTtlMs = 30 * 60_000,
  maxRooms = 500,
} = {}) {
  const rooms = new Map();

  const cleanupExpired = (now = Date.now()) => {
    for (const [id, room] of rooms.entries()) {
      if (now >= room.expiresAt) {
        for (const listener of room.listeners) {
          try {
            listener({ type: "ended", reason: "expired", sessionId: id });
          } catch {
            // Ignore closed subscriber errors
          }
        }
        room.listeners.clear();
        rooms.delete(id);
      }
    }
  };

  const toPublicSnapshot = (room) => ({
    sessionId: room.sessionId,
    lat: room.lat,
    lng: room.lng,
    label: room.label,
    active: room.active,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
    expiresAt: room.expiresAt,
  });

  return {
    createSession(
      { lat, lng, label = "Safety Live Check-In", durationMinutes = 30 },
      now = Date.now()
    ) {
      cleanupExpired(now);

      if (rooms.size >= maxRooms) {
        const oldestKey = rooms.keys().next().value;
        if (oldestKey !== undefined) {
          const oldest = rooms.get(oldestKey);
          oldest?.listeners?.clear();
          rooms.delete(oldestKey);
        }
      }

      const clampedMins = Math.min(60, Math.max(5, Number(durationMinutes) || 30));
      const ttlMs = clampedMins * 60_000 || defaultTtlMs;
      const sessionId = crypto.randomBytes(9).toString("base64url");
      const hostToken = crypto.randomBytes(18).toString("base64url");
      const cleanLabel =
        typeof label === "string" && label.trim()
          ? label.trim().slice(0, 80)
          : "Safety Live Check-In";

      const room = {
        sessionId,
        hostToken,
        lat,
        lng,
        label: cleanLabel,
        active: true,
        createdAt: now,
        updatedAt: now,
        expiresAt: now + ttlMs,
        listeners: new Set(),
      };

      rooms.set(sessionId, room);

      return {
        ...toPublicSnapshot(room),
        hostToken,
      };
    },

    getSessionSnapshot(sessionId, now = Date.now()) {
      cleanupExpired(now);
      const room = rooms.get(sessionId);
      if (!room) return null;
      return toPublicSnapshot(room);
    },

    updateSessionLocation(sessionId, hostToken, { lat, lng }, now = Date.now()) {
      cleanupExpired(now);
      const room = rooms.get(sessionId);
      if (!room) return { ok: false, status: 404, error: "Live share session not found or expired." };
      if (!safeTokenMatch(hostToken, room.hostToken)) {
        return { ok: false, status: 403, error: "Unauthorized live share token." };
      }
      if (!room.active) {
        return { ok: false, status: 410, error: "Live share session has already ended." };
      }

      room.lat = lat;
      room.lng = lng;
      room.updatedAt = now;

      const snapshot = toPublicSnapshot(room);
      for (const listener of room.listeners) {
        try {
          listener({ type: "update", snapshot });
        } catch {
          // Ignore subscriber errors
        }
      }
      return { ok: true, snapshot };
    },

    // Adds time to a running session (same link). Never more than
    // maxAheadMinutes ahead of now, so a link can't be left open for days.
    extendSession(sessionId, hostToken, { minutes = 30, maxAheadMinutes = 120 } = {}, now = Date.now()) {
      cleanupExpired(now);
      const room = rooms.get(sessionId);
      if (!room) return { ok: false, status: 404, error: "Live share session not found or expired." };
      if (!safeTokenMatch(hostToken, room.hostToken)) {
        return { ok: false, status: 403, error: "Unauthorized live share token." };
      }
      if (!room.active) {
        return { ok: false, status: 410, error: "Live share session has already ended." };
      }
      const addMs = Math.min(60, Math.max(5, Number(minutes) || 30)) * 60_000;
      room.expiresAt = Math.min(Math.max(room.expiresAt, now) + addMs, now + maxAheadMinutes * 60_000);
      room.updatedAt = now;
      const snapshot = toPublicSnapshot(room);
      for (const listener of room.listeners) {
        try {
          listener({ type: "update", snapshot });
        } catch {
          // Ignore subscriber errors
        }
      }
      return { ok: true, snapshot };
    },

    stopSession(sessionId, hostToken, now = Date.now()) {
      cleanupExpired(now);
      const room = rooms.get(sessionId);
      if (!room) return { ok: false, status: 404, error: "Live share session not found." };
      if (!safeTokenMatch(hostToken, room.hostToken)) {
        return { ok: false, status: 403, error: "Unauthorized live share token." };
      }

      room.active = false;
      room.updatedAt = now;
      const snapshot = toPublicSnapshot(room);

      for (const listener of room.listeners) {
        try {
          listener({ type: "ended", reason: "stopped", snapshot });
        } catch {
          // Ignore subscriber errors
        }
      }
      room.listeners.clear();
      return { ok: true, snapshot };
    },

    subscribe(sessionId, listener, now = Date.now()) {
      cleanupExpired(now);
      const room = rooms.get(sessionId);
      if (!room) return null;
      room.listeners.add(listener);
      return () => {
        room.listeners.delete(listener);
      };
    },
  };
}
