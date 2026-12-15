import { createUserListStore } from "./userListStore";

// Checklists saved from the AI assistant (users/{uid}/checklists when logged in).
export const checklistService = createUserListStore("checklists");
export const CHECKLISTS_CHANGED_EVENT = checklistService.changeEvent;
