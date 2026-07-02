import { useEffect, useState } from "react";
import { getSession, type Session } from "@/lib/auth";

export function useAuth(): Session | null {
  const [session, setSession] = useState<Session | null>(getSession());
  useEffect(() => {
    const onChange = () => setSession(getSession());
    window.addEventListener("duxing-auth", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("duxing-auth", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);
  return session;
}
