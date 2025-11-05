"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export default function EditMakul({
  onClose,
  makul,
  semesters,
  prodis,
  jurusans,
}: {
  onClose: () => void
  makul: { id_matakuliah: string; nama_matakuliah: string; id_semester: string }
  semesters: { id_semester: string; no_semester: number; id_prodi: string }[]
  prodis: { id_prodi: string; kode_prodi: string; nama_prodi: string; id_jurusan: string; jenjang: string }[]
  jurusans: { id_jurusan: string; nama_jurusan: string }[]
}) {
  const [nama, setNama] = useState(makul.nama_matakuliah)
  const [selectedProdi, setSelectedProdi] = useState("")
  const [selectedSemester, setSelectedSemester] = useState(makul.id_semester)
  const [loading, setLoading] = useState(false)
  const [filteredSemesters, setFilteredSemesters] = useState<typeof semesters>([])
  const [currentJenjang, setCurrentJenjang] = useState("")
  const [currentJurusanName, setCurrentJurusanName] = useState("")

  useEffect(() => {
    // set selectedProdi based on makul.id_semester
    const sm = semesters.find((s) => s.id_semester === makul.id_semester)
    if (sm) {
      setSelectedProdi(sm.id_prodi)
    }
  }, [makul.id_semester, semesters])

  useEffect(() => {
    if (selectedProdi) {
      const fs = semesters.filter((s) => s.id_prodi === selectedProdi)
      setFilteredSemesters(fs)
      // ensure selectedSemester belongs to this prodi; otherwise reset to first
      if (!fs.find((s) => s.id_semester === selectedSemester) && fs.length > 0) {
        setSelectedSemester(fs[0].id_semester)
      }
      const pr = prodis.find((p) => p.id_prodi === selectedProdi)
      setCurrentJenjang(pr ? pr.jenjang : "")
      const jr = jurusans.find((j) => j.id_jurusan === pr?.id_jurusan)
      setCurrentJurusanName(jr ? jr.nama_jurusan : "")
    } else {
      setFilteredSemesters([])
      setCurrentJenjang("")
      setCurrentJurusanName("")
    }
  }, [selectedProdi, selectedSemester, semesters, prodis, jurusans])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSemester) {
      alert("Silakan pilih semester.")
      return
    }
    if (!nama.trim()) {
      alert("Nama mata kuliah tidak boleh kosong.")
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from("mata_kuliahs")
        .update({
          nama_matakuliah: nama.trim(),
          id_semester: selectedSemester,
        })
        .eq("id_matakuliah", makul.id_matakuliah)

      if (error) throw error
      onClose()
    } catch (err: any) {
      console.error("Gagal memperbarui mata kuliah:", err)
      alert("Gagal memperbarui mata kuliah.\n\nDetail: " + (err.message || JSON.stringify(err)))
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

        <h2 className="text-xl font-bold text-center mb-4">Edit Mata Kuliah</h2>

        <form onSubmit={handleUpdate} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Kode MK</label>
            <Input
              value={makul.id_matakuliah}
              readOnly
              className="bg-gray-300 border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Nama Mata Kuliah</label>
            <Input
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
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
