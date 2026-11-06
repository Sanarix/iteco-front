import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://iteco-back.vercel.app";

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});
