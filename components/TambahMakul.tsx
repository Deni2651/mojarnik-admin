"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export default function TambahMakul({
  onClose,
  semesters,
  prodis,
  jurusans,
}: {
  onClose: () => void
  semesters: { id_semester: string; no_semester: number; id_prodi: string }[]
  prodis: { id_prodi: string; kode_prodi: string; nama_prodi: string; id_jurusan: string; jenjang: string }[]
  jurusans: { id_jurusan: string; nama_jurusan: string }[]
}) {
  const [idMakul, setIdMakul] = useState("")
  const [nama, setNama] = useState("")
  const [selectedProdi, setSelectedProdi] = useState("")
  const [selectedSemester, setSelectedSemester] = useState("")
  const [loading, setLoading] = useState(false)
  const [filteredSemesters, setFilteredSemesters] = useState<typeof semesters>([])
  const [currentJenjang, setCurrentJenjang] = useState("")
  const [currentJurusanName, setCurrentJurusanName] = useState("")

  useEffect(() => {
    generateNextId()
  }, [])

  useEffect(() => {
    if (selectedProdi) {
      const fs = semesters.filter((s) => s.id_prodi === selectedProdi)
      setFilteredSemesters(fs)
      // auto-select first semester if exists
      if (fs.length > 0) setSelectedSemester(fs[0].id_semester)
      const pr = prodis.find((p) => p.id_prodi === selectedProdi)
      setCurrentJenjang(pr ? pr.jenjang : "")
      const jr = jurusans.find((j) => j.id_jurusan === pr?.id_jurusan)
      setCurrentJurusanName(jr ? jr.nama_jurusan : "")
    } else {
      setFilteredSemesters([])
      setSelectedSemester("")
      setCurrentJenjang("")
      setCurrentJurusanName("")
    }
  }, [selectedProdi, semesters, prodis, jurusans])

  const generateNextId = async () => {
    try {
      const { data, error } = await supabase.from("mata_kuliahs").select("id_matakuliah")
      if (error) throw error
      let nextNumber = 1
      if (data && data.length > 0) {
        const last = data
          .map((d: any) => parseInt((d.id_matakuliah || "").replace(/[^0-9]/g, "")))
          .filter((n: number) => !isNaN(n))
          .sort((a: number, b: number) => b - a)[0]
        if (last && !isNaN(last)) nextNumber = last + 1
      }
      setIdMakul(`MK${String(nextNumber).padStart(3, "0")}`)
    } catch (err) {
      console.error("Gagal generate id mata kuliah:", err)
      setIdMakul("MK000")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSemester) {
      alert("Silakan pilih semester terkait (atau pilih program studi lalu pilih semester).")
      return
    }
    if (!nama.trim()) {
      alert("Nama mata kuliah tidak boleh kosong.")
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.from("mata_kuliahs").insert([
        {
          id_matakuliah: idMakul,
          nama_matakuliah: nama.trim(),
          id_semester: selectedSemester,
        },
      ])
      if (error) throw error
      // Close modal setelah sukses
      onClose()
    } catch (err: any) {
      console.error("Gagal menambah mata kuliah:", err)
      alert("Gagal menambah mata kuliah.\n\nDetail: " + (err.message || JSON.stringify(err)))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-[430px] rounded-2xl shadow-lg relative p-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-black"
        >
          <X size={22} />
        </button>

        <h2 className="text-xl font-bold text-center mb-4">Tambah Mata Kuliah</h2>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Kode MK</label>
            <Input
                placeholder="Masukkan kode mata kuliah"
                value={idMakul}
                onChange={(e) => setIdMakul(e.target.value)}
                className="bg-gray-300 border border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Nama Mata Kuliah</label>
            <Input
              placeholder="Masukkan nama mata kuliah"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="bg-gray-300 border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Program Studi</label>
            <select
              value={selectedProdi}
              onChange={(e) => setSelectedProdi(e.target.value)}
              className="w-full bg-gray-300 rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="">Pilih Program Studi</option>
              {prodis.map((p) => (
                <option key={p.id_prodi} value={p.id_prodi}>
                  {p.nama_prodi} ({p.kode_prodi})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Semester</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="w-full bg-gray-300 rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="">Pilih Semester</option>
              {filteredSemesters.map((s) => (
                <option key={s.id_semester} value={s.id_semester}>
                  {s.id_semester} — Semester {s.no_semester}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Jenjang Pendidikan</label>
            <Input value={currentJenjang || "-"} readOnly className="bg-gray-200 border-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Jurusan</label>
            <Input value={currentJurusanName || "-"} readOnly className="bg-gray-200 border-none" />
          </div>

          <div className="pt-3">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-200 text-black font-bold text-lg py-6 rounded-full hover:bg-gray-300 transition"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
