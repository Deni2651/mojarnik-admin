"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export default function TambahProdi({
  onClose,
  jurusanList,
  onSuccess,
}: {
  onClose: () => void
  jurusanList: { id_jurusan: string; nama_jurusan: string }[]
  onSuccess: () => void
}) {
  const [kode, setKode] = useState("")
  const [nama, setNama] = useState("")
  const [jenjang, setJenjang] = useState("")
  const [idJurusan, setIdJurusan] = useState("")
  const [deskripsi, setDeskripsi] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!jenjang) {
      alert("Silakan pilih jenjang pendidikan.")
      return
    }

    setLoading(true)

    try {
      const { data: prodiData, error: fetchError } = await supabase
        .from("prodis")
        .select("id_prodi")

      if (fetchError) throw fetchError

      let nextNumber = 1
      if (prodiData && prodiData.length > 0) {
        const lastId = prodiData
          .map((p) => parseInt(p.id_prodi.replace("P", "")))
          .filter((num) => !isNaN(num))
          .sort((a, b) => b - a)[0]
        nextNumber = lastId + 1
      }

      const newId = `P${String(nextNumber).padStart(2, "0")}`

      const { error: insertError } = await supabase.from("prodis").insert([
        {
          id_prodi: newId,
          kode_prodi: kode.trim(),
          nama_prodi: nama.trim(),
          jenjang,
          id_jurusan: idJurusan,
          deskripsi_prodi: deskripsi.trim(),
        },
      ])

      if (insertError) throw insertError

      // ✅ Tutup modal dan refresh data
      onSuccess()
      onClose()
    } catch (err: any) {
      console.error("Gagal menambah prodi:", err)
      alert("Gagal menambah prodi.\n\nDetail: " + (err.message || JSON.stringify(err)))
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

        <h2 className="text-xl font-bold text-center mb-4">Tambah Program Studi</h2>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Kode Program Studi</label>
            <Input
              placeholder="Masukkan kode prodi"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              required
              className="bg-gray-300 border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Nama Program Studi</label>
            <Input
              placeholder="Masukkan nama prodi"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="bg-gray-300 border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Jenjang Pendidikan</label>
            <select
              value={jenjang}
              onChange={(e) => setJenjang(e.target.value)}
              required
              className="w-full bg-gray-300 rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="">Pilih Jenjang</option>
              <option value="Diploma I (D1)">Diploma I (D1)</option>
              <option value="Diploma II (D2)">Diploma II (D2)</option>
              <option value="Diploma III (D3)">Diploma III (D3)</option>
              <option value="Diploma IV (D4)">Diploma IV (D4)</option>
              <option value="Strata II Terapan (S2 Terapan)">Strata II Terapan (S2 Terapan)</option>
              <option value="Strata III Terapan (S3 Terapan)">Strata III Terapan (S3 Terapan)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Jurusan</label>
            <select
              value={idJurusan}
              onChange={(e) => setIdJurusan(e.target.value)}
              required
              className="w-full bg-gray-300 rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="">Pilih Jurusan</option>
              {jurusanList.map((j) => (
                <option key={j.id_jurusan} value={j.id_jurusan}>
                  {j.nama_jurusan}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Deskripsi</label>
            <Input
              placeholder="Masukkan deskripsi prodi"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="bg-gray-300 border-none"
            />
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
