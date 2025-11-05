"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from "react";

type UserContextType = {
  username: string;
  setUsername: (value: string) => void;
  roleName: string;
  setRoleName: (value: string) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  // 🧩 Ambil dari localStorage segera di inisialisasi (bukan nunggu useEffect)
  const [username, setUsername] = useState<string>(
    typeof window !== "undefined" ? localStorage.getItem("username") || "" : ""
  );
  const [roleName, setRoleName] = useState<string>(
    typeof window !== "undefined" ? localStorage.getItem("roleName") || "" : ""
  );

  // 🧠 Kalau user login dari tab lain, sinkronkan otomatis
  useEffect(() => {
    const syncUser = () => {
      const storedUsername = localStorage.getItem("username");
      const storedRoleName = localStorage.getItem("roleName");
      if (storedUsername) setUsername(storedUsername);
      if (storedRoleName) setRoleName(storedRoleName);
    };

    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, []);

  // Simpan setiap kali state berubah
  useEffect(() => {
    if (username) localStorage.setItem("username", username);
    if (roleName) localStorage.setItem("roleName", roleName);
  }, [username, roleName]);

  return (
    <UserContext.Provider value={{ username, setUsername, roleName, setRoleName }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
}
