"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export default function EditJurusan({
  onClose,
  jurusan,
}: {
  onClose: () => void
  jurusan: {
    id_jurusan: string
    kode_jurusan: string
    nama_jurusan: string
    deskripsi_jurusan: string
  }
}) {
  const [kode, setKode] = useState("")
  const [nama, setNama] = useState("")
  const [deskripsi, setDeskripsi] = useState("")
  const [loading, setLoading] = useState(false)

  // ⏳ Isi field otomatis dari props
  useEffect(() => {
    if (jurusan) {
      setKode(jurusan.kode_jurusan)
      setNama(jurusan.nama_jurusan)
      setDeskripsi(jurusan.deskripsi_jurusan)
    }
  }, [jurusan])

  // 🔄 Fungsi update
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase
        .from("jurusans")
        .update({
          kode_jurusan: kode,
          nama_jurusan: nama,
          deskripsi_jurusan: deskripsi,
        })
        .eq("id_jurusan", jurusan.id_jurusan)

      if (error) throw error

      onClose()
    } catch (err) {
      console.error("Gagal memperbarui jurusan:", err)
      alert("Terjadi kesalahan saat memperbarui data.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-[400px] rounded-2xl shadow-lg relative p-8">
        {/* Tombol X */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-black"
        >
          <X size={22} />
        </button>

        <h2 className="text-xl font-bold text-center mb-4">Edit Jurusan</h2>

        <form onSubmit={handleUpdate} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Kode</label>
            <Input
              placeholder="Masukkan Kode"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              required
              className="bg-gray-300 border-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Nama Jurusan</label>
            <Input
              placeholder="Masukkan Nama Jurusan"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="bg-gray-300 border-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Deskripsi Jurusan</label>
            <Input
              placeholder="Masukkan Deskripsi Jurusan"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              required
              className="bg-gray-300 border-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          <div className="pt-3">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-200 text-black font-bold text-lg py-6 rounded-full shadow-sm hover:bg-gray-300 active:scale-95 transition"
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
