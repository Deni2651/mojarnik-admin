"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Pencil, Trash2, X } from "lucide-react"
import TambahDosen from "@/components/TambahDosen"
import EditDosen from "@/components/EditDosen"
import LoadingModal from "@/components/LoadingModal"

export default function DosenPage() {
  const [dosen, setDosen] = useState<{ id_dosen: string; nama_dosen: string; email?: string }[]>([])
  const [search, setSearch] = useState("")
  const [filterBy, setFilterBy] = useState("id_dosen")
  const [showModal, setShowModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedDosen, setSelectedDosen] = useState<any>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [loading, setLoading] = useState(true)

  // 🧭 Ambil data dosen
  useEffect(() => {
    fetchDosen()

    const channel = supabase
      .channel("public:dosens")
      .on("postgres_changes", { event: "*", schema: "public", table: "dosens" }, () => fetchDosen())
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchDosen = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("dosens")
      .select("*")
      .order("id_dosen", { ascending: true })

    if (error) console.error("Error:", error)
    else setDosen(data || [])
    setLoading(false)
  }

  // 🔎 Filter pencarian
  const filtered = dosen.filter((d) => {
    const val = search.toLowerCase()
    if (filterBy === "id_dosen") return d.id_dosen.toLowerCase().includes(val)
    if (filterBy === "nama_dosen") return d.nama_dosen.toLowerCase().includes(val)
    if (filterBy === "email") return d.email?.toLowerCase().includes(val)
    return true
  })

  // 🗑️ Hapus dosen
  const handleDelete = async () => {
    if (!selectedDosen) return
    const { error } = await supabase.from("dosens").delete().eq("id_dosen", selectedDosen.id_dosen)
    if (error) console.error(error)
    setShowDeleteConfirm(false)
    setSelectedDosen(null)
  }

  return (
    <div className="flex flex-col">
      {loading && <LoadingModal />}
      {/* Header Merah */}
      <div className="bg-red-600 text-white px-8 py-6 flex justify-between items-center rounded-t-xl">
        <h1 className="text-3xl font-bold">Manajemen Dosen</h1>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-white text-red-600 font-semibold hover:bg-red-50 rounded-full px-5 py-2"
        >
          + Tambah Dosen
        </Button>
      </div>

      {/* Konten */}
      <Card className="p-6 mt-0 rounded-t-none shadow-md">
        {/* 🔍 Area Filter */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-6 w-full">
          <div className="flex items-center gap-3">
            <span className="font-medium text-gray-700">Filter berdasarkan:</span>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="bg-red-600 text-white rounded-md px-4 py-2 font-medium cursor-pointer focus:outline-none hover:bg-red-700 transition"
            >
              <option value="id_dosen">Kode Dosen</option>
              <option value="nama_dosen">Nama Dosen</option>
              <option value="email">Email</option>
            </select>
          </div>

          {/* Input cari */}
          <div className="relative w-full md:w-1/3">
            <Input
              placeholder={`Cari berdasarkan ${
                filterBy === "id_dosen"
                  ? "kode dosen..."
                  : filterBy === "nama_dosen"
                  ? "nama dosen..."
                  : "email dosen..."
              }`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-3 pr-10"
            />
          </div>
        </div>

        {/* 📋 Tabel Data Dosen */}
        <div className="overflow-x-auto">
          <table className="min-w-full border-t border-gray-200">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-700 font-semibold">
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Nama Dosen</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-400">
                    Tidak ada data dosen
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id_dosen}
                    className="border-t border-gray-100 hover:bg-gray-50 transition"
                  >
                    <td className="py-3 px-4">{item.id_dosen}</td>
                    <td className="py-3 px-4">{item.nama_dosen}</td>
                    <td className="py-3 px-4">{item.email || "-"}</td>
                    <td className="py-3 px-4 text-center flex justify-center gap-3">
                      <button
                        onClick={() => {
                          setSelectedDosen(item)
                          setShowEditModal(true)
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedDosen(item)
                          setShowDeleteConfirm(true)
                        }}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Tambah */}
      {showModal && (
        <TambahDosen
          onClose={() => setShowModal(false)}
          onSuccess={fetchDosen}
          open={showModal}
        />
      )}

      {/* Modal Edit */}
      {showEditModal && selectedDosen && (
        <EditDosen
          data={selectedDosen}
          onClose={() => setShowEditModal(false)}
          onSuccess={fetchDosen}
          open={showEditModal}
        />
      )}

      {/* Konfirmasi Hapus */}
      {showDeleteConfirm && selectedDosen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-2xl shadow-lg relative p-8 text-center">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-black"
            >
              <X size={22} />
            </button>

            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Yakin ingin menghapus data dosen ini?
            </h2>
            <p className="text-gray-600 mb-6">{selectedDosen.nama_dosen}</p>

            <div className="flex justify-center gap-3">
              <Button
                onClick={handleDelete}
                className="bg-red-600 text-white font-semibold px-6 py-2 rounded-full hover:bg-red-700"
              >
                Hapus
              </Button>
              <Button
                onClick={() => setShowDeleteConfirm(false)}
                className="bg-gray-200 text-black font-semibold px-6 py-2 rounded-full hover:bg-gray-300"
              >
                Batal
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
