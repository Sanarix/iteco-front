import axios from "axios";
import { apiClient } from "@/shared/api/axios";
import { clearToken, getToken } from "@/shared/auth/session";
import type { AuthSession, AuthUser, UserRole } from "@/shared/auth/types";

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

export type LoginInput = {
  email: string;
  password: string;
};

export async function registerUser(input: RegisterInput): Promise<AuthSession> {
  const { data } = await apiClient.post<AuthSession>("/auth/register", input);
  return data;
}

export async function loginUser(input: LoginInput): Promise<AuthSession> {
  const { data } = await apiClient.post<AuthSession>("/auth/login", input);
  return data;
}

export async function fetchMe(): Promise<AuthUser | null> {
  if (!getToken()) {
    return null;
  }
  try {
    const { data } = await apiClient.get<AuthUser>("/auth/me");
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearToken();
      return null;
    }
    throw error;
  }
}

export function readApiError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") {
      return message;
    }
  }
  return fallback;
}
