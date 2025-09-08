// Base URL of your API, defaults to local dev server
export const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8080/api'
export const FRONTEND_BASE_URL =
  (import.meta as any).env?.VITE_FRONTEND_BASE_URL || 'http://localhost:5173'
