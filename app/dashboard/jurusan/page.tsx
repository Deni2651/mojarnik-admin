"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Pencil, Trash2, X } from "lucide-react"
import TambahJurusan from "@/components/TambahJurusan"
import EditJurusan from "@/components/EditJurusan"
import LoadingModal from "@/components/LoadingModal"

export default function JurusanPage() {
  const [jurusan, setJurusan] = useState<
    { id_jurusan: string; kode_jurusan: string; nama_jurusan: string; deskripsi_jurusan: string }[]
  >([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterBy, setFilterBy] = useState("kode_jurusan")
  const [showModal, setShowModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedJurusan, setSelectedJurusan] = useState<any>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    fetchJurusan()

    const channel = supabase
      .channel("public:jurusans")
      .on("postgres_changes", { event: "*", schema: "public", table: "jurusans" }, () =>
        fetchJurusan()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchJurusan = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("jurusans")
      .select("*")
      .order("id_jurusan", { ascending: true })

    if (error) console.error("Error:", error)
    else setJurusan(data || [])
    setTimeout(() => setLoading(false), 700)
  }

  const filtered = jurusan.filter((j) => {
    const val = search.toLowerCase()
    if (filterBy === "kode_jurusan") return j.kode_jurusan.toLowerCase().includes(val)
    if (filterBy === "nama_jurusan") return j.nama_jurusan.toLowerCase().includes(val)
    if (filterBy === "deskripsi_jurusan") return j.deskripsi_jurusan.toLowerCase().includes(val)
    return true
  })

  // Hapus jurusan
  const handleDelete = async () => {
    if (!selectedJurusan) return
    const { error } = await supabase
      .from("jurusans")
      .delete()
      .eq("id_jurusan", selectedJurusan.id_jurusan)

    if (error) console.error(error)
    setShowDeleteConfirm(false)
    setSelectedJurusan(null)
  }

  return (
    <div className="flex flex-col">
      {loading && <LoadingModal />}
      {/* Header Merah */}
      <div className="bg-red-600 text-white px-8 py-6 flex justify-between items-center rounded-t-xl">
        <h1 className="text-3xl font-bold">Manajemen Jurusan</h1>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-white text-red-600 font-semibold hover:bg-red-50 rounded-full px-5 py-2"
        >
          + Tambah Jurusan
        </Button>
      </div>

      {/* Konten */}
      <Card className="p-6 mt-0 rounded-t-none shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-6">
            {/* Filter Dropdown */}
            <div className="flex items-center gap-3">
                <span className="text-gray-700 font-medium">Filter berdasarkan:</span>
                <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                className="bg-red-600 text-white rounded-md px-4 py-2 font-medium cursor-pointer focus:outline-none hover:bg-red-700 transition"
                >
                <option value="kode_jurusan">Kode Jurusan</option>
                <option value="nama_jurusan">Nama Jurusan</option>
                <option value="deskripsi_jurusan">Deskripsi Jurusan</option>
                </select>
            </div>

            {/* Input cari */}
            <div className="relative w-full md:w-1/3">
                <Input
                placeholder={`Cari berdasarkan ${
                    filterBy === "kode_jurusan"
                    ? "kode jurusan..."
                    : filterBy === "nama_jurusan"
                    ? "nama jurusan..."
                    : "deskripsi jurusan..."
                }`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-3 pr-10"
                />
            </div>
        </div>


        {/* Tabel */}
        <div className="overflow-x-auto">
          <table className="min-w-full border-t border-gray-200">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-700 font-semibold">
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Nama Jurusan</th>
                <th className="py-3 px-4">Deskripsi</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-400">
                    Tidak ada data jurusan
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id_jurusan}
                    className="border-t border-gray-100 hover:bg-gray-50 transition"
                  >
                    <td className="py-3 px-4">{item.kode_jurusan}</td>
                    <td className="py-3 px-4">{item.nama_jurusan}</td>
                    <td className="py-3 px-4">{item.deskripsi_jurusan}</td>
                    <td className="py-3 px-4 text-center flex justify-center gap-3">
                      <button
                        onClick={() => {
                          setSelectedJurusan(item)
                          setShowEditModal(true)
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedJurusan(item)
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
      {showModal && <TambahJurusan onClose={() => setShowModal(false)} />}

      {/* Modal Edit */}
      {showEditModal && selectedJurusan && (
        <EditJurusan jurusan={selectedJurusan} onClose={() => setShowEditModal(false)} />
      )}

      {/* Konfirmasi Hapus */}
      {showDeleteConfirm && selectedJurusan && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-2xl shadow-lg relative p-8 text-center">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-black"
            >
              <X size={22} />
            </button>

            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Yakin ingin menghapus jurusan ini?
            </h2>
            <p className="text-gray-600 mb-6">{selectedJurusan.nama_jurusan}</p>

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
