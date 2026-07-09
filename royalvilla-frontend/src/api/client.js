import axios from "axios";

// Public, read-only calls hit the API directly.
export const api = axios.create({
  baseURL: "/api",
});

// Auth + any write/protected calls go through the BFF (RoyalVillaWeb),
// which holds the JWT in a secure httpOnly cookie and attaches it
// server-side — the browser/JS never sees the token.
export const bff = axios.create({
  baseURL: "/bff",
  withCredentials: true,
});

function unwrap(promise) {
  return promise.then((res) => res.data?.data ?? res.data);
}

export const villasApi = {
  list: () => unwrap(api.get("/villa")),
  get: (id) => unwrap(api.get(`/villa/${id}`)),
  create: (payload) => unwrap(bff.post("/villa", payload)),
  update: (id, payload) => unwrap(bff.put(`/villa/${id}`, payload)),
  remove: (id) => unwrap(bff.delete(`/villa/${id}`)),
};

export const amenitiesApi = {
  list: () => unwrap(api.get("/villa-amenitie")),
  get: (id) => unwrap(api.get(`/villa-amenitie/${id}`)),
  create: (payload) => unwrap(bff.post("/villa-amenitie", payload)),
  update: (id, payload) => unwrap(bff.put(`/villa-amenitie/${id}`, payload)),
  remove: (id) => unwrap(bff.delete(`/villa-amenitie/${id}`)),
};

export const bookingsApi = {
  mine: () => unwrap(bff.get("/booking/mine")),
  all: () => unwrap(bff.get("/booking")),
  create: (payload) => unwrap(bff.post("/booking", payload)),
  cancel: (id) => unwrap(bff.delete(`/booking/${id}`)),
};

export const authApi = {
  login: (payload) => unwrap(bff.post("/auth/login", payload)),
  register: (payload) => unwrap(bff.post("/auth/register", payload)),
  logout: () => unwrap(bff.post("/auth/logout")),
  me: () => unwrap(bff.get("/auth/me")),
};
