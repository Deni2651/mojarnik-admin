"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

export default function TambahJurusan({ onClose }: { onClose: () => void }) {
  const [kode, setKode] = useState("")
  const [nama, setNama] = useState("")
  const [deskripsi, setDeskripsi] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // 1️⃣ Ambil semua id_jurusan yang ada
      const { data: jurusanData, error: fetchError } = await supabase
        .from("jurusans")
        .select("id_jurusan")

      if (fetchError) throw fetchError

      // 2️⃣ Ambil nomor terakhir
      let nextNumber = 1
      if (jurusanData && jurusanData.length > 0) {
        const lastId = jurusanData
          .map((j) => parseInt(j.id_jurusan.replace("J", "")))
          .filter((num) => !isNaN(num))
          .sort((a, b) => b - a)[0]
        nextNumber = lastId + 1
      }

      // 3️⃣ Buat ID baru misal J01, J02, dst
      const newId = `J${String(nextNumber).padStart(2, "0")}`

      // 4️⃣ Insert data ke tabel jurusans
      const { error: insertError } = await supabase.from("jurusans").insert([
        {
          id_jurusan: newId,
          kode_jurusan: kode,
          nama_jurusan: nama,
          deskripsi_jurusan: deskripsi,
        },
      ])

      if (insertError) throw insertError

      // 5️⃣ Tutup modal setelah sukses
      onClose()
    } catch (err) {
      console.error("Gagal menambah jurusan:", err)
      alert("Terjadi kesalahan saat menambah jurusan.")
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

        <h2 className="text-xl font-bold text-center mb-4">Tambah Jurusan</h2>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Input Kode */}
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

          {/* Input Nama Jurusan */}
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

          {/* Input Deskripsi */}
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

          {/* Tombol Simpan */}
          <div className="pt-3">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-200 text-black font-bold text-lg py-6 rounded-full shadow-sm hover:bg-gray-300 active:scale-95 transition"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
