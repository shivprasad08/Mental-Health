"use client";

import { usePathname } from "@/i18n/routing";
import { AuthGuard } from "@/components/auth/AuthGuard";

export function AuthGuardProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const isPublic = pathname === "/" || pathname === "/login";
  
  if (isPublic) {
    return <>{children}</>;
  }
  
  return <AuthGuard>{children}</AuthGuard>;
}
