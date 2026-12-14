import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" }
});

export function errorMessage(error) {
  return error.response?.data?.message || "We could not complete that request. Please try again.";
}

