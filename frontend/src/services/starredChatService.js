import { createUserListStore } from "./userListStore";

// Starred AI assistant conversations (users/{uid}/starredChats when logged in).
export const starredChatService = createUserListStore("starredChats");

export { toStoredMessages } from "../utils/chatUtils";
