"use client"

import Image from "next/image"
import { useState, useMemo, ReactNode } from "react"
import { useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Home, BookOpen, BarChart3, LogOut,
  Bell, Book, Search, Menu
} from "lucide-react"

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const [selectedMenu, setSelectedMenu] = useState("Home")
  const [isOpen, setIsOpen] = useState(true)

  // Ambil role dari query string: ?role=prodi / ?role=sistem
  const searchParams = useSearchParams()
  const role = searchParams.get("role")
  const adminName = useMemo(
    () => (role === "sistem" ? "Admin Sistem" : "Admin Prodi"),
    [role]
  )

  const menuItems = [
    { name: "Home", icon: Home, href: "/dashboard" },
    { name: "Modul", icon: BookOpen, href: "/dashboard/modul" },
    { name: "Kelola Modul", icon: BookOpen, href: "/dashboard/kelola" },
    { name: "Statistik", icon: BarChart3, href: "/dashboard/statistik" },
    { name: "Logout", icon: LogOut, href: "/login" },
  ]

  return (
    <div className="flex h-screen bg-gray-50">
      {/* === Sidebar === */}
      <aside
        className={`bg-rose-50 border-r border-gray-200
          transition-all duration-300 ease-in-out
          ${isOpen ? "w-64" : "w-16"}`}
      >
        <div className="flex flex-col items-center py-6">
            <Image
                src="/logo.png"
                alt="Logo Kiri"
                width={120}
                height={120}
                priority
                className={`transition-all duration-300 ${isOpen ? "w-[120px]" : "w-10"}`}
            />
        </div>

        <nav className="px-2">
          {menuItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              onClick={() => setSelectedMenu(item.name)}
              className={`flex items-center gap-3 w-full px-3 py-3 mb-1 rounded-lg transition-all
                ${selectedMenu === item.name
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "text-gray-700 hover:bg-red-100"}
              `}
            >
              <item.icon size={20} />
              {isOpen && <span className="font-medium">{item.name}</span>}
            </a>
          ))}
        </nav>
      </aside>

      {/* === Main Content === */}
      <main className="flex-1 flex flex-col transition-all duration-300 ease-in-out">
        {/* Header */}
        <header className="bg-red-600 px-6 py-4 flex justify-between items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            className="text-white hover:bg-white/20"
          >
            <Menu className="w-6 h-6" />
          </Button>

          <div className="relative flex-1 max-w-xl mx-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Cari modul..."
              className="w-full pl-10 pr-4 py-2 bg-white rounded-lg border-none focus:ring-2 focus:ring-white/30"
            />
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col text-white text-right">
              <span className="font-medium">Teknik Informatika</span>
              <span className="text-white/80">{adminName}</span>
            </div>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full" />
            </Button>
          </div>
        </header>

        {/* Tempat menampilkan halaman child */}
        <div className="flex-1 p-8 overflow-auto">{children}</div>
      </main>
    </div>
  )
}
