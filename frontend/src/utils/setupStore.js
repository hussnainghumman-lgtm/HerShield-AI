// Small first-time setup flags (this device only).
const FAKE_KEY = "hershield_fakecall_tried";
export const SETUP_EVENT = "hershield:setup-changed";
export const FAKE_CALL_EVENT = "hershield:open-fake-call";

export function fakeCallTried() {
  try {
    return localStorage.getItem(FAKE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markFakeCallTried() {
  try {
    localStorage.setItem(FAKE_KEY, "1");
  } catch {
    // ignore
  }
  window.dispatchEvent(new window.Event(SETUP_EVENT));
}

export function requestFakeCall() {
  window.dispatchEvent(new window.Event(FAKE_CALL_EVENT));
}
