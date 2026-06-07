/**
 * Simple in-memory store for pending access requests.
 * Replace with a database (e.g. SQLite, MongoDB) for persistence across restarts.
 */
const requests = new Map();

module.exports = {
  set: (id, data) => requests.set(id, data),
  get: (id) => requests.get(id),
  delete: (id) => requests.delete(id),
  has: (id) => requests.has(id),
};
