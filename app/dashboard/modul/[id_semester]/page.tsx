"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen } from "lucide-react"

export default function SemesterDetailPage() {
  const { id_semester } = useParams<{ id_semester: string }>()
  const [matkuls, setMatkuls] = useState<
    { id_matakuliah: string; nama_matakuliah: string; nama_prodi: string }[]
  >([])
  const router = useRouter()

  useEffect(() => {
    if (id_semester) fetchMatkuls(id_semester)
  }, [id_semester])

  const fetchMatkuls = async (idSemester: string) => {
    try {
      const { data, error } = await supabase
        .from("mata_kuliahs")
        .select(`
          id_matakuliah,
          nama_matakuliah,
          semesters (
            prodis (
              nama_prodi
            )
          )
        `)
        .eq("id_semester", idSemester)

      if (error) throw error

      const formatted = (data || []).map((mk: any) => ({
        id_matakuliah: mk.id_matakuliah,
        nama_matakuliah: mk.nama_matakuliah,
        nama_prodi: mk.semesters?.prodis?.nama_prodi || "-",
      }))
      setMatkuls(formatted)
    } catch (err) {
      console.error("fetchMatkuls error:", err)
      setMatkuls([])
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <button
        onClick={() => router.back()}
        className="text-[#E30613] font-medium hover:underline w-fit"
      >
        ← Kembali ke daftar semester
      </button>

      <h2 className="text-2xl font-bold text-[#E30613]">
        Daftar Mata Kuliah Semester Ini
      </h2>

      {matkuls.length === 0 ? (
        <p className="text-gray-500 italic">Belum ada mata kuliah di semester ini.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {matkuls.map((mk) => (
            <Card
              key={mk.id_matakuliah}
              onClick={() =>
                router.push(`/dashboard/modul/${id_semester}/${mk.id_matakuliah}`)
              }
              className="border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
            >
              <CardContent className="flex items-center gap-4 py-4 px-6">
                <BookOpen className="w-10 h-10 text-[#E30613]" />
                <div>
                  <h3 className="font-bold text-lg">{mk.nama_matakuliah}</h3>
                  <p className="text-gray-500 text-sm">{mk.nama_prodi}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
