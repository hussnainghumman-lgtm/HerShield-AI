import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { checklistService, CHECKLISTS_CHANGED_EVENT } from "../services/checklistService";

// Saved checklists for the current user (or this device when logged out), kept in sync
// across the chat, the assistant sidebar and the dashboard.
export function useSavedChecklists() {
  const { user } = useAuth() || {};
  const userId = user?.uid || null;
  const [checklists, setChecklists] = useState(() => checklistService.readCached(userId));

  useEffect(() => {
    let active = true;
    setChecklists(checklistService.readCached(userId));
    checklistService.getAll(userId).then((list) => {
      if (active) setChecklists(list);
    });
    const handleChange = () => setChecklists(checklistService.readCached(userId));
    window.addEventListener(CHECKLISTS_CHANGED_EVENT, handleChange);
    return () => {
      active = false;
      window.removeEventListener(CHECKLISTS_CHANGED_EVENT, handleChange);
    };
  }, [userId]);

  const save = useCallback((checklist) => checklistService.save(userId, checklist), [userId]);
  const remove = useCallback((id) => checklistService.remove(userId, id), [userId]);
  const toggleItem = useCallback(
    (checklist, index) =>
      checklistService.save(userId, {
        ...checklist,
        items: checklist.items.map((item, i) => (i === index ? { ...item, done: !item.done } : item)),
        updatedAt: Date.now(),
      }),
    [userId]
  );

  return { checklists, save, remove, toggleItem, isGuest: !userId };
}
