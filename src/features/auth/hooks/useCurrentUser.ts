"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchMe } from "@/features/auth/api/authApi";
import { clearToken, setToken } from "@/shared/auth/session";
import type { AuthUser } from "@/shared/auth/types";

export const currentUserKey = ["auth", "me"] as const;

export function useCurrentUser() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return useQuery({
    queryKey: currentUserKey,
    queryFn: fetchMe,
    enabled: ready,
    retry: false,
  });
}

export function useAuthSession() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  const saveSession = (token: string, user: AuthUser) => {
    setToken(token);
    queryClient.setQueryData(currentUserKey, user);
    router.push("/orders");
  };

  const logout = () => {
    clearToken();
    queryClient.setQueryData(currentUserKey, null);
    if (pathname.startsWith("/account")) {
      router.push("/");
    }
  };

  return { saveSession, logout };
}
