import { Card, CardContent } from "@/components/ui/card"
import { Book, Download, Eye } from "lucide-react"

export default function Page() {
  const stats = [
    { label: "Total Modul", value: "345", icon: Book },
    { label: "Total Unduh", value: "2.345", icon: Download },
    { label: "Total Dilihat", value: "3.456", icon: Eye },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((s) => (
        <Card key={s.label} className="bg-white shadow-sm hover:shadow-md">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
              <s.icon className="w-6 h-6 text-red-500" />
            </div>
            <p className="text-sm text-gray-500 mb-1">{s.label}</p>
            <p className="text-3xl font-bold text-gray-800">{s.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
