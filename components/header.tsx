import { Bell } from "lucide-react"

interface HeaderProps {
  title?: string
  showSearch?: boolean
  className?: string
}

export default function Header({
  title = "",
  showSearch = true,
  className = "",
}: HeaderProps) {
  return (
    <header
      className={`bg-red-500 px-6 py-4 flex justify-between items-center ${className}`}
    >
      {showSearch && (
        <input
          type="text"
          placeholder="Cari modul..."
          className="w-80 rounded-md px-3 py-2 text-sm outline-none"
        />
      )}
      <div className="flex items-center gap-4 text-white">
        {title && <span className="font-medium">{title}</span>}
        <Bell className="cursor-pointer" />
      </div>
    </header>
  )
}
