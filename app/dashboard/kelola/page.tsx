"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2 } from "lucide-react"
import TambahModulModal from "@/components/TambahModulModal"
import EditModulModal from "@/components/EditModulModal"
import LoadingModal from "@/components/LoadingModal"

interface ModulData {
  id_modul: string
  judul_modul: string
  mata_kuliah: string
  semester: number
  download_count: number
}

export default function KelolaModulPage() {
  const searchParams = useSearchParams()
  const role = searchParams.get("role")

  const [moduls, setModuls] = useState<ModulData[]>([])
  const [showModal, setShowModal] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [selectedModulId, setSelectedModulId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchModuls()
    const channel = supabase
      .channel("realtime_moduls")
      .on("postgres_changes", { event: "*", schema: "public", table: "moduls" }, () => fetchModuls())
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchModuls = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("moduls")
        .select(`
          id_modul,
          judul_modul,
          file_url,
          download,
          detail_matakuliahs (
            id_detail,
            mata_kuliahs (
              id_matakuliah,
              nama_matakuliah,
              semesters ( no_semester )
            )
          )
        `)
        .order("judul_modul", { ascending: true })

      if (error) {
        console.error("Error fetching moduls:", error)
        return
      }

      const formatted = (data || []).map((m: any) => ({
        id_modul: m.id_modul,
        judul_modul: m.judul_modul,
        mata_kuliah: m.detail_matakuliahs?.mata_kuliahs?.nama_matakuliah || "-",
        semester: m.detail_matakuliahs?.mata_kuliahs?.semesters?.no_semester || 0,
        download_count: m.download ?? 0,
      }))

      setModuls(formatted)
    } catch (err) {
      console.error("Error:", err)
    } finally {
      setTimeout(() => setLoading(false), 700) // ✅ ubah ke false
    }
  }

  const handleEdit = (id: string) => {
    setSelectedModulId(id)
    setShowEdit(true)
  }

  const handleDelete = async (idModul: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus modul ini?")) return

    const { error } = await supabase.from("moduls").delete().eq("id_modul", idModul)
    if (error) {
      console.error("Error deleting modul:", error)
      alert("Gagal menghapus modul")
    } else {
      alert("Modul berhasil dihapus")
      fetchModuls()
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {loading && <LoadingModal />} {/* ✅ tampil otomatis */}

      {/* Modal Tambah & Edit */}
      <TambahModulModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSaved={() => fetchModuls()}
      />
      <EditModulModal
        open={showEdit}
        idModul={selectedModulId || ""}
        onClose={() => setShowEdit(false)}
        onSaved={() => fetchModuls()}
      />

      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-[#E30613]">Kelola Modul</h1>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-[#E30613] hover:bg-[#C00510] text-white font-medium px-6 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Modul
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Judul Modul</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Mata Kuliah</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Semester</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Download</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {moduls.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  Tidak ada data modul
                </td>
              </tr>
            ) : (
              moduls.map((modul) => (
                <tr key={modul.id_modul} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{modul.judul_modul}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{modul.mata_kuliah}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-center">{modul.semester}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-center">{modul.download_count}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEdit(modul.id_modul)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(modul.id_modul)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
