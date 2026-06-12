"use client";

import { useEffect, useState } from "react";

export type Role = "patient" | "asha_worker" | "doctor";

export interface SaathiAuth {
  phone: string;
  role: Role;
  name: string;
  isAuthenticated: boolean;
  loginTime: number;
}

export function getMockName(role: Role): string {
  if (role === "patient") return "Ravi Kumar";
  if (role === "asha_worker") return "Sunita Devi";
  if (role === "doctor") return "Dr. Priya Sharma";
  return "Unknown";
}

export function getMockProfile(role: Role) {
  if (role === "patient") {
    return {
      name: "Ravi Kumar",
      age: 28,
      village: "Wardha, Maharashtra",
      mood_history: ["anxious", "sad", "neutral"],
      assigned_asha: "Sunita Devi",
      upcoming_appointment: "Dr. Priya Sharma, 15 June 10:00 AM",
    };
  }
  if (role === "asha_worker") {
    return {
      name: "Sunita Devi",
      village: "Wardha, Maharashtra",
      patients_assigned: 12,
      follow_ups_due: 4,
      last_training: "10 May 2026",
    };
  }
  if (role === "doctor") {
    return {
      name: "Dr. Priya Sharma",
      specialisation: "Psychiatry",
      hospital: "District Hospital Wardha",
      patients_today: 8,
      next_slot: "10:00 AM",
    };
  }
  return {};
}

export function useAuth() {
  const [auth, setAuth] = useState<Partial<SaathiAuth>>({ isAuthenticated: false });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const authData = localStorage.getItem("saathi_auth");
    if (authData) {
      try {
        setAuth(JSON.parse(authData));
      } catch (e) {
        console.error("Failed to parse saathi_auth", e);
      }
    }
    setIsLoaded(true);
  }, []);

  return {
    isAuthenticated: auth.isAuthenticated === true,
    role: auth.role,
    name: auth.name,
    phone: auth.phone,
    isLoaded,
  };
}

export function signOut() {
  localStorage.removeItem("saathi_auth");
  localStorage.removeItem("saathi_user_profile");
  window.location.href = "/login";
}
