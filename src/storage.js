// The prototype was written for Claude's artifact storage (window.storage).
// On a normal website we back the same calls with the browser's localStorage.
// NOTE: data is kept per browser on each device — it is not shared between users.
const PREFIX = "rpb:";
window.storage = {
  async get(key) {
    const v = localStorage.getItem(PREFIX + key);
    return v === null ? null : { key, value: v };
  },
  async set(key, value) {
    localStorage.setItem(PREFIX + key, value);
    return { key, value };
  },
  async delete(key) {
    localStorage.removeItem(PREFIX + key);
    return { key, deleted: true };
  },
};
