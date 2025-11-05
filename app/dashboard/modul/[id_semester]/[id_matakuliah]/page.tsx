"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, ExternalLink } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export default function ModulListPage() {
  const { id_semester, id_matakuliah } = useParams<{
    id_semester: string
    id_matakuliah: string
  }>()
  const [moduls, setModuls] = useState<
    {
      id_modul: string
      id_detail: string
      judul_modul: string
      file_url: string
      uploaded_by: string | null
      uploaded_at: string | null
    }[]
  >([])
  const [namaMatkul, setNamaMatkul] = useState<string>("")
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (id_matakuliah) {
      fetchMatkulName(id_matakuliah)
      fetchModulsByMatkul(id_matakuliah)
    }
  }, [id_matakuliah])

  const fetchMatkulName = async (idMatkul: string) => {
    const { data, error } = await supabase
      .from("mata_kuliahs")
      .select("nama_matakuliah")
      .eq("id_matakuliah", idMatkul)
      .single()

    if (!error && data) setNamaMatkul(data.nama_matakuliah)
  }

  const fetchModulsByMatkul = async (idMatkul: string) => {
    try {
      const { data: details, error: detailsErr } = await supabase
        .from("detail_matakuliahs")
        .select("id_detail")
        .eq("id_matakuliah", idMatkul)

      if (detailsErr) throw detailsErr

      const ids = (details || []).map((d: any) => d.id_detail)
      if (ids.length === 0) {
        setModuls([])
        return
      }

      const { data: modulesData, error: modulesErr } = await supabase
        .from("moduls")
        .select("id_modul, id_detail, judul_modul, file_url, uploaded_by, uploaded_at")
        .in("id_detail", ids)
        .order("uploaded_at", { ascending: false })

      if (modulesErr) throw modulesErr

      setModuls(modulesData || [])
    } catch (err) {
      console.error("fetchModulsByMatkul error:", err)
      setModuls([])
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <button
        onClick={() => router.back()}
        className="text-[#E30613] font-medium hover:underline w-fit"
      >
        ← Kembali ke daftar mata kuliah
      </button>

      <h1 className="text-3xl font-bold text-[#E30613]">
        {namaMatkul || "Daftar Modul Mata Kuliah"}
      </h1>

      {moduls.length === 0 ? (
        <p className="text-gray-500 italic">
          Belum ada modul yang diunggah untuk mata kuliah ini.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {moduls.map((modul) => (
            <div
              key={modul.id_modul}
              className="relative group"
              onMouseEnter={() => setHoveredId(modul.id_modul)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <a
                href={modul.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Card className="border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer">
                  <CardContent className="flex items-center gap-4 py-4 px-6">
                    <div className="flex items-center justify-center w-14 h-14 bg-[#E30613] rounded-md">
                      <FileText className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{modul.judul_modul}</h3>
                      <p className="text-gray-500 text-sm">
                        Diupload oleh {modul.uploaded_by ?? "-"}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {modul.uploaded_at
                          ? new Date(modul.uploaded_at).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "-"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </a>

              {/* Panel hover ala Notion */}
              <AnimatePresence>
                {hoveredId === modul.id_modul && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-1/2 -translate-y-1/2 right-4 flex items-center gap-2 bg-white border border-gray-200 shadow-md rounded-lg px-3 py-1.5"
                  >
                    <a
                      href={modul.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[#E30613] text-sm font-medium hover:underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
