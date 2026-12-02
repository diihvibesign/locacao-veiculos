import axios from "axios";

export const DEFAULT_JSON_SERVER_URL = "http://localhost:3001";

function resolverBaseUrl(): string {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== "undefined") {
    const isLocalViteStandalone =
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
      window.location.port === "5173";
    if (isLocalViteStandalone) {
      return DEFAULT_JSON_SERVER_URL;
    }
  }
  return "/api";
}

export const api = axios.create({
  baseURL: resolverBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});
