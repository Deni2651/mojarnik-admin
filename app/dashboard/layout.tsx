"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserProvider, useUser } from "@/components/context/UserContext";
import {
  Home,
  BookOpen,
  BarChart3,
  LogOut,
  Bell,
  Search,
  Menu,
  GraduationCap,
  Users,
  FileText,
  Building2,
  NotebookPen,
  UserCircle,
  DatabaseBackup,
} from "lucide-react";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "dosen";
  const [isOpen, setIsOpen] = useState(true);

  const { username, roleName, setUsername, setRoleName } = useUser();

  // 🧠 Langsung sinkronkan user context dari localStorage setiap kali layout dimuat
  useEffect(() => {
    const syncUser = () => {
      const storedUsername = localStorage.getItem("username");
      const storedRoleName = localStorage.getItem("roleName");
      if (storedUsername) setUsername(storedUsername);
      if (storedRoleName) setRoleName(storedRoleName);
    };

    syncUser();

    // Pantau perubahan di localStorage (misal dari login page)
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, [setUsername, setRoleName]);

  // Re-sync setiap kali route berubah (misalnya setelah login redirect ke dashboard)
  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    const storedRoleName = localStorage.getItem("roleName");
    if (storedUsername) setUsername(storedUsername);
    if (storedRoleName) setRoleName(storedRoleName);
  }, [pathname, setUsername, setRoleName]);

  const basePath = "/dashboard";

  const menuItems =
    role === "sistem"
      ? [
          { name: "Home", icon: Home, href: `${basePath}?role=${role}` },
          {
            name: "Jurusan",
            icon: Building2,
            href: `${basePath}/jurusan?role=${role}`,
          },
          {
            name: "Program Studi",
            icon: GraduationCap,
            href: `${basePath}/prodi?role=${role}`,
          },
          {
            name: "Mata Kuliah",
            icon: NotebookPen,
            href: `${basePath}/matakuliah?role=${role}`,
          },
          {
            name: "Dosen",
            icon: Users,
            href: `${basePath}/dosen?role=${role}`,
          },
          {
            name: "Dosen Mata Kuliah",
            icon: FileText,
            href: `${basePath}/dosen-matakuliah?role=${role}`,
          },
          {
            name: "Kelola Modul",
            icon: BookOpen,
            href: `${basePath}/kelola?role=${role}`,
          },
          {
            name: "Backup & Restore",
            icon: DatabaseBackup,
            href: `${basePath}/backup-restore?role=${role}`,
          },
        ]
      : role === "prodi"
      ? [
          { name: "Home", icon: Home, href: `${basePath}?role=${role}` },
          {
            name: "Modul",
            icon: BookOpen,
            href: `${basePath}/modul?role=${role}`,
          },
          {
            name: "Kelola Modul",
            icon: FileText,
            href: `${basePath}/kelola?role=${role}`,
          },
          {
            name: "Statistik",
            icon: BarChart3,
            href: `${basePath}/statistik?role=${role}`,
          },
        ]
      : [
          { name: "Home", icon: Home, href: `${basePath}?role=${role}` },
          {
            name: "Dosen Mata Kuliah",
            icon: FileText,
            href: `${basePath}/dosen-matakuliah?role=${role}`,
          },
          {
            name: "Kelola Modul",
            icon: BookOpen,
            href: `${basePath}/kelola?role=${role}`,
          },
        ];

  const normalize = (p: string) => (p ? p.replace(/\/+$/, "") : p);
  const currentPath = normalize(pathname);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* === Sidebar === */}
      <aside
        className={`bg-rose-50 border-r border-gray-200 transition-all duration-300 ease-in-out
        flex flex-col ${isOpen ? "w-64" : "w-16"}`}
      >
        <div className="flex flex-col items-center py-6">
          <Image
            src="/logo.png"
            alt="Logo Kiri"
            width={120}
            height={120}
            priority
            className={`transition-all duration-300 ${
              isOpen ? "w-[120px]" : "w-10"
            }`}
          />
        </div>

        <nav className="px-2 flex-1">
          {menuItems.map((item) => {
            const itemPathRaw = item.href.split("?")[0] || "/";
            const itemPath = normalize(itemPathRaw);
            const isActive =
              itemPath === "/dashboard"
                ? currentPath === itemPath
                : currentPath === itemPath ||
                  currentPath.startsWith(itemPath + "/");

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 w-full px-3 py-3 mb-1 rounded-lg transition-all
                  ${
                    isActive
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "text-gray-700 hover:bg-red-100"
                  }`}
              >
                <item.icon size={20} />
                {isOpen && <span className="font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="px-2 mb-4">
          <Button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white"
          >
            <LogOut size={18} />
            {isOpen && <span>Logout</span>}
          </Button>
        </div>
      </aside>

      {/* === Main Content === */}
      <main className="flex-1 flex flex-col transition-all duration-300 ease-in-out">
        {/* Header */}
        <header className="bg-red-600 px-6 py-4 flex justify-between items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen((v) => !v)}
            className="text-white hover:bg-white/20"
          >
            <Menu className="w-6 h-6" />
          </Button>

          <div className="relative flex-1 max-w-xl mx-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Cari modul, dosen, atau mata kuliah..."
              className="w-full pl-10 pr-4 py-2 bg-white rounded-lg border-none focus:ring-2 focus:ring-white/30"
            />
          </div>

          <div className="flex items-center gap-6">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full" />
            </Button>

            <div
              onClick={() => router.push("/dashboard/profil")}
              className="flex items-center gap-3 cursor-pointer bg-white/10 px-3 py-2 rounded-lg hover:bg-white/20 transition"
            >
              <UserCircle className="w-8 h-8 text-white" />
              <div className="flex flex-col text-white leading-tight">
                <span className="font-semibold">
                  {username || "Memuat..."}
                </span>
                <span className="text-white/80 text-xs">
                  {roleName || "-"}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-auto">{children}</div>
      </main>
    </div>
  );
}

export default function DashboardLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProvider>
      <DashboardLayout>{children}</DashboardLayout>
    </UserProvider>
  );
}
