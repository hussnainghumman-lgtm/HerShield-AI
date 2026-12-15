import { useCallback } from "react";
import { checklistService } from "../services/checklistService";
import { useUserList } from "./useUserList";

// Saved checklists, shared by the chat, the assistant sidebar and the dashboard.
export function useSavedChecklists() {
  const { items, save, remove, isGuest } = useUserList(checklistService);

  // Any edit (tick, rename, add/remove item, start again) saves the whole checklist.
  const update = useCallback(
    (checklist) => save({ ...checklist, updatedAt: Date.now() }),
    [save]
  );

  return { checklists: items, save, update, remove, isGuest };
}
