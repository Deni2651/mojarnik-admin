"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Pencil, Trash2, X } from "lucide-react"
import TambahMakul from "@/components/TambahMakul"
import EditMakul from "@/components/EditMakul"
import LoadingModal from "@/components/LoadingModal"

export default function MataKuliahPage() {
  const [mataKuliah, setMataKuliah] = useState<
    { id_matakuliah: string; nama_matakuliah: string; id_semester: string }[]
  >([])

  const [semesters, setSemesters] = useState<
    { id_semester: string; no_semester: number; id_prodi: string }[]
  >([])

  const [prodis, setProdis] = useState<
    { id_prodi: string; kode_prodi: string; nama_prodi: string; id_jurusan: string; jenjang: string }[]
  >([])

  const [jurusans, setJurusans] = useState<
    { id_jurusan: string; nama_jurusan: string }[]
  >([])

  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterBy, setFilterBy] = useState("id_matakuliah")
  const [showModal, setShowModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedMakul, setSelectedMakul] = useState<any>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Fetch data
  useEffect(() => {
    fetchData()

    const channel = supabase
      .channel("public:mata_kuliahs")
      .on("postgres_changes", { event: "*", schema: "public", table: "mata_kuliahs" }, () =>
        fetchData()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [{ data: mk }, { data: sm }, { data: pr }, { data: jr }] = await Promise.all([
      supabase.from("mata_kuliahs").select("*").order("id_matakuliah", { ascending: true }),
      supabase.from("semesters").select("*"),
      supabase.from("prodis").select("*"),
      supabase.from("jurusans").select("*"),
    ])
    setMataKuliah(mk || [])
    setSemesters(sm || [])
    setProdis(pr || [])
    setJurusans(jr || [])
    setTimeout (() => setLoading(false), 700)
  }

  const filtered = mataKuliah.filter((mk) => {
    const val = search.toLowerCase()
    if (filterBy === "id_matakuliah") return mk.id_matakuliah.toLowerCase().includes(val)
    if (filterBy === "nama_matakuliah") return mk.nama_matakuliah.toLowerCase().includes(val)
    return true
  })

  const handleDelete = async () => {
    if (!selectedMakul) return
    const { error } = await supabase
      .from("mata_kuliahs")
      .delete()
      .eq("id_matakuliah", selectedMakul.id_matakuliah)

    if (error) console.error(error)
    setShowDeleteConfirm(false)
    setSelectedMakul(null)
  }

  return (
    <div className="flex flex-col">
      {loading && <LoadingModal />}
      {/* Header Merah */}
      <div className="bg-red-600 text-white px-8 py-6 flex justify-between items-center rounded-t-xl">
        <h1 className="text-3xl font-bold">Manajemen Mata Kuliah</h1>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-white text-red-600 font-semibold hover:bg-red-50 rounded-full px-5 py-2"
        >
          + Tambah Makul
        </Button>
      </div>

      {/* Konten */}
      <Card className="p-6 mt-0 rounded-t-none shadow-md">
        {/* Filter & Pencarian */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-6 w-full">
          <div className="flex items-center gap-3">
            <span className="font-medium text-gray-700">Filter berdasarkan:</span>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="bg-red-600 text-white rounded-md px-4 py-2 font-medium cursor-pointer focus:outline-none hover:bg-red-700 transition"
            >
              <option value="id_matakuliah">Kode MK</option>
              <option value="nama_matakuliah">Nama MK</option>
            </select>
          </div>

          <div className="relative w-full md:w-1/3">
            <Input
              placeholder={`Cari berdasarkan ${
                filterBy === "id_matakuliah" ? "kode mata kuliah..." : "nama mata kuliah..."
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
                <th className="py-3 px-4">Kode MK</th>
                <th className="py-3 px-4">Nama Mata Kuliah</th>
                <th className="py-3 px-4">Program Studi</th>
                <th className="py-3 px-4">Jenjang Pendidikan</th>
                <th className="py-3 px-4">Jurusan</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-gray-400">
                    Tidak ada data mata kuliah
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const sm = semesters.find((s) => s.id_semester === item.id_semester)
                  const pr = prodis.find((p) => p.id_prodi === sm?.id_prodi)
                  const jr = jurusans.find((j) => j.id_jurusan === pr?.id_jurusan)
                  return (
                    <tr key={item.id_matakuliah} className="border-t border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4">{item.id_matakuliah}</td>
                      <td className="py-3 px-4">{item.nama_matakuliah}</td>
                      <td className="py-3 px-4">{pr ? pr.nama_prodi : "-"}</td>
                      <td className="py-3 px-4">{pr ? pr.jenjang : "-"}</td>
                      <td className="py-3 px-4">{jr ? jr.nama_jurusan : "-"}</td>
                      <td className="py-3 px-4 text-center flex justify-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedMakul(item)
                            setShowEditModal(true)
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedMakul(item)
                            setShowDeleteConfirm(true)
                          }}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Tambah */}
      {showModal && (
        <TambahMakul
          onClose={() => setShowModal(false)}
          semesters={semesters}
          prodis={prodis}
          jurusans={jurusans}
        />
      )}

      {/* Modal Edit */}
      {showEditModal && selectedMakul && (
        <EditMakul
          onClose={() => setShowEditModal(false)}
          makul={selectedMakul}
          semesters={semesters}
          prodis={prodis}
          jurusans={jurusans}
        />
      )}

      {/* Konfirmasi Hapus */}
      {showDeleteConfirm && selectedMakul && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-2xl shadow-lg relative p-8 text-center">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-black"
            >
              <X size={22} />
            </button>

            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Yakin ingin menghapus mata kuliah ini?
            </h2>
            <p className="text-gray-600 mb-6">{selectedMakul.nama_matakuliah}</p>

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
