"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Card, CardContent } from "@/components/ui/card"
import { GraduationCap } from "lucide-react"

export default function ModulPage() {
  const [prodis, setProdis] = useState<{ id_prodi: string; nama_prodi: string }[]>([])
  const [selectedProdi, setSelectedProdi] = useState<string>("")
  const [semesters, setSemesters] = useState<
    { id_semester: string; no_semester: number; jumlah_matkul: number }[]
  >([])
  const router = useRouter()

  // Ambil daftar prodi
  useEffect(() => {
    fetchProdis()
  }, [])

  const fetchProdis = async () => {
    const { data, error } = await supabase
      .from("prodis")
      .select("id_prodi, nama_prodi")
      .order("nama_prodi", { ascending: true })
    if (!error) setProdis(data)
  }

  const fetchSemesters = async (idProdi: string) => {
    const { data, error } = await supabase
      .from("semesters")
      .select(`id_semester, no_semester, mata_kuliahs (id_matakuliah)`)
      .eq("id_prodi", idProdi)
      .order("no_semester", { ascending: true })

    if (!error) {
      const formatted = data.map((s) => ({
        id_semester: s.id_semester,
        no_semester: s.no_semester,
        jumlah_matkul: s.mata_kuliahs?.length || 0,
      }))
      setSemesters(formatted)
    }
  }

  const handleProdiChange = (value: string) => {
    setSelectedProdi(value)
    setSemesters([])
    if (value) fetchSemesters(value)
  }

  const handleSemesterClick = (idSemester: string) => {
    router.push(`/dashboard/modul/${idSemester}`)
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold text-[#E30613]">Modul per Semester</h1>

      {/* Dropdown Pilih Prodi */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <label className="font-medium text-gray-700">Pilih Program Studi:</label>
        <select
          className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#E30613]"
          value={selectedProdi}
          onChange={(e) => handleProdiChange(e.target.value)}
        >
          <option value="">-- Pilih Prodi --</option>
          {prodis.map((p) => (
            <option key={p.id_prodi} value={p.id_prodi}>
              {p.nama_prodi}
            </option>
          ))}
        </select>
      </div>

      {/* Daftar Semester */}
      {selectedProdi === "" ? (
        <p className="text-gray-500 italic mt-4">Silakan pilih prodi terlebih dahulu.</p>
      ) : semesters.length === 0 ? (
        <p className="text-gray-500 italic mt-4">Tidak ada data semester untuk prodi ini.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {semesters.map((s) => (
            <Card
              key={s.id_semester}
              onClick={() => handleSemesterClick(s.id_semester)}
              className="bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 rounded-2xl cursor-pointer hover:-translate-y-1"
            >
              <CardContent className="flex flex-col items-center justify-center py-10">
                <GraduationCap className="w-14 h-14 text-[#E30613] mb-4" />
                <h2 className="text-xl font-bold text-[#E30613] mb-1">
                  SEMESTER {s.no_semester}
                </h2>
                <p className="text-gray-600 font-medium">
                  Mata Kuliah : {s.jumlah_matkul}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
