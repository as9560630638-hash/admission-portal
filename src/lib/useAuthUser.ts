"use client";

import { useEffect, useState } from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  centerId?: string | null;
};

export function useAuthUser(defaultName: string, expectedRole?: string) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userName, setUserName] = useState(defaultName);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          window.location.replace("/?login=1");
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        if (data?.user) {
          if (expectedRole && data.user.role !== expectedRole && data.redirectTo) {
            window.location.replace(data.redirectTo);
            return;
          }
          setUser(data.user);
          setUserName(data.user.name || defaultName);
        }
      })
      .catch(() => {
        // Ignore transient network failures
      });

    return () => {
      active = false;
    };
  }, [defaultName, expectedRole]);

  return { user, userName };
}
