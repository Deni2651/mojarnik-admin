"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabaseClient"

export default function TambahDosen({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const [idDosen, setIdDosen] = useState("")
  const [namaDosen, setNamaDosen] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      generateId()
    } else {
      // reset ketika modal ditutup
      setNamaDosen("")
      setEmail("")
    }
  }, [open])

  const generateId = async () => {
    try {
      const { data, error } = await supabase
        .from("dosens")
        .select("id_dosen")
        .order("id_dosen", { ascending: false })
        .limit(1)

      if (error) throw error

      if (data && data.length > 0) {
        const last = parseInt((data[0].id_dosen || "D000").replace(/[^0-9]/g, "")) || 0
        setIdDosen(`D${String(last + 1).padStart(3, "0")}`)
      } else {
        setIdDosen("D001")
      }
    } catch (err) {
      console.error("Gagal generate id dosen:", err)
      setIdDosen("D001")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!namaDosen.trim()) {
      alert("Nama dosen wajib diisi.")
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.from("dosens").insert([
        { id_dosen: idDosen.trim(), nama_dosen: namaDosen.trim(), email: email.trim() || null },
      ])
      if (error) throw error
      onSuccess()
      onClose()
    } catch (err: any) {
      console.error("Gagal menambah dosen:", err)
      alert("Gagal menambah dosen.\n\nDetail: " + (err.message || JSON.stringify(err)))
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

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

        <h2 className="text-xl font-bold text-center mb-4">Tambah Dosen</h2>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Kode Dosen</label>
            <Input
              placeholder="Masukkan kode dosen"
              value={idDosen}
              onChange={(e) => setIdDosen(e.target.value)}
              className="bg-gray-100 border border-gray-300"
            />
            <p className="text-xs text-gray-500 italic mt-1">Otomatis diisi, bisa diubah manual</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Nama Dosen</label>
            <Input
              placeholder="Masukkan nama dosen"
              value={namaDosen}
              onChange={(e) => setNamaDosen(e.target.value)}
              required
              className="bg-gray-300 border-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Email</label>
            <Input
              placeholder="Masukkan email (opsional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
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
