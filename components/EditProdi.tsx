"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export default function EditProdi({
  onClose,
  prodi,
  jurusanList,
}: {
  onClose: () => void
  prodi: {
    id_prodi: string
    kode_prodi: string
    nama_prodi: string
    jenjang: string
    id_jurusan: string
    deskripsi_prodi: string
  }
  jurusanList: { id_jurusan: string; nama_jurusan: string }[]
}) {
  const [kode, setKode] = useState(prodi.kode_prodi)
  const [nama, setNama] = useState(prodi.nama_prodi)
  const [jenjang, setJenjang] = useState(prodi.jenjang)
  const [idJurusan, setIdJurusan] = useState(prodi.id_jurusan)
  const [deskripsi, setDeskripsi] = useState(prodi.deskripsi_prodi)
  const [loading, setLoading] = useState(false)

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!jenjang) {
      alert("Silakan pilih jenjang pendidikan.")
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from("prodis")
        .update({
          kode_prodi: kode.trim(),
          nama_prodi: nama.trim(),
          jenjang: jenjang as any, // enum jenjang_enum
          id_jurusan: idJurusan,
          deskripsi_prodi: deskripsi.trim(),
        })
        .eq("id_prodi", prodi.id_prodi)

      if (error) throw error
      onClose()
    } catch (err: any) {
      console.error("Gagal memperbarui prodi:", err)
      alert("Gagal memperbarui prodi.\n\nDetail: " + (err.message || JSON.stringify(err)))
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

        <h2 className="text-xl font-bold text-center mb-4">Edit Program Studi</h2>

        <form onSubmit={handleUpdate} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Kode Program Studi</label>
            <Input
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              required
              className="bg-gray-300 border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Nama Program Studi</label>
            <Input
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
              <option value="Strata II Terapan (S2 Terapan)">
                Strata II Terapan (S2 Terapan)
              </option>
              <option value="Strata III Terapan (S3 Terapan)">
                Strata III Terapan (S3 Terapan)
              </option>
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
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
