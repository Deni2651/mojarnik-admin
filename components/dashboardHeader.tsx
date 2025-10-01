"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Bell, Search, User } from "lucide-react"

interface DashboardHeaderProps {
  onToggleSidebar?: () => void
}

export default function DashboardHeader({ onToggleSidebar }: DashboardHeaderProps) {
  return (
    <header className="bg-red-500 px-8 py-4">
      <div className="flex justify-between items-center">
        {/* Tombol toggle sidebar (mobile) */}
        <button
          onClick={onToggleSidebar}
          className="mr-4 text-white md:hidden text-2xl"
        >
          ☰
        </button>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="Cari modul..."
            className="w-full pl-10 pr-4 py-2 bg-white rounded-lg border-none focus:ring-2 focus:ring-white/30"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-6 ml-8 text-white">
          <div className="flex flex-col items-end leading-tight">
            <span className="font-medium">Teknik Informatika</span>
            <span className="text-white/80 text-sm">Admin Prodi</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20 relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full"></span>
          </Button>
          <User className="w-6 h-6 hidden md:block" />
        </div>
      </div>
    </header>
  )
}
