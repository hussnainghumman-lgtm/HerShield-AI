import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

// Live list from a createUserListStore() store for the current user (or this device when
// logged out), kept in sync across every screen that shows it.
export function useUserList(store) {
  const { user } = useAuth() || {};
  const userId = user?.uid || null;
  const [items, setItems] = useState(() => store.readCached(userId));
  const [syncError, setSyncError] = useState(() => store.readSyncError?.(userId) || null);

  useEffect(() => {
    let active = true;
    setItems(store.readCached(userId));
    setSyncError(store.readSyncError?.(userId) || null);
    store.getAll(userId).then((list) => {
      if (!active) return;
      setItems(list);
      setSyncError(store.readSyncError?.(userId) || null);
    });
    const handleChange = () => {
      setItems(store.readCached(userId));
      setSyncError(store.readSyncError?.(userId) || null);
    };
    window.addEventListener(store.changeEvent, handleChange);
    return () => {
      active = false;
      window.removeEventListener(store.changeEvent, handleChange);
    };
  }, [store, userId]);

  const save = useCallback((item) => store.save(userId, item), [store, userId]);
  const remove = useCallback((id) => store.remove(userId, id), [store, userId]);

  return { items, save, remove, isGuest: !userId, syncError };
}
