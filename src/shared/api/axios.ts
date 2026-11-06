import axios from "axios";
import { getToken } from "@/shared/auth/session";

export const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "https://iteco-back.vercel.app";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
