"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabaseClient"

export default function EditDosen({ open, onClose, onSuccess, data }: { open: boolean; onClose: () => void; onSuccess: () => void; data: any }) {
  const [idDosen, setIdDosen] = useState("")
  const [namaDosen, setNamaDosen] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (data) {
      setIdDosen(data.id_dosen)
      setNamaDosen(data.nama_dosen || "")
      setEmail(data.email || "")
    }
  }, [data])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!namaDosen.trim()) {
      alert("Nama dosen wajib diisi.")
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from("dosens")
        .update({ nama_dosen: namaDosen.trim(), email: email.trim() || null })
        .eq("id_dosen", idDosen)

      if (error) throw error
      onSuccess()
      onClose()
    } catch (err: any) {
      console.error("Gagal memperbarui dosen:", err)
      alert("Gagal memperbarui dosen.\n\nDetail: " + (err.message || JSON.stringify(err)))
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
          aria-label="Close"
        >
          <X size={22} />
        </button>

        <h2 className="text-xl font-bold text-center mb-4">Edit Dosen</h2>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Kode Dosen</label>
            <Input value={idDosen} readOnly className="bg-gray-200 border-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Nama Dosen</label>
            <Input
              value={namaDosen}
              onChange={(e) => setNamaDosen(e.target.value)}
              required
              className="bg-gray-300 border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Email</label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="bg-gray-300 border-none"
            />
          </div>

          <div className="pt-3">
            <Button type="submit" disabled={loading} className="w-full bg-gray-200 text-black font-bold text-lg py-6 rounded-full hover:bg-gray-300 transition">
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
