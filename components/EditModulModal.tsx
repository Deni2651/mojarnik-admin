"use client"

import { useState, useEffect, DragEvent } from "react"
import { supabase } from "@/lib/supabaseClient"
import { X, UploadCloud } from "lucide-react"

interface EditModulModalProps {
  open: boolean
  onClose: () => void
  onSaved?: () => void
  idModul?: string // id modul yang mau diedit
}

export default function EditModulModal({ open, onClose, onSaved, idModul }: EditModulModalProps) {
  const [judul, setJudul] = useState("")
  const [mataKuliah, setMataKuliah] = useState("")
  const [semester, setSemester] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [oldFileUrl, setOldFileUrl] = useState<string>("")
  const [mataKuliahList, setMataKuliahList] = useState<any[]>([])
  const [semesterList, setSemesterList] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    if (open && idModul) {
      fetchData()
      fetchModul()
    }
  }, [open, idModul])

  // 🔹 Ambil data dropdown
  const fetchData = async () => {
        const { data: mk } = await supabase.from("mata_kuliahs").select("*").order("nama_matakuliah")
        const { data: sm, error: smError } = await supabase
        .from("semesters")
        .select(`
            id_semester,
            no_semester,
            prodis ( nama_prodi )
        `)
        .order("no_semester")

        if (smError) console.error("Error ambil semester:", smError)
        setSemesterList(sm || [])
        setMataKuliahList(mk || [])
    }

    // 🔹 Ambil data modul yang mau diedit
    const fetchModul = async () => {
    const { data, error } = await supabase
        .from("moduls")
        .select(`
        id_modul,
        judul_modul,
        file_url,
        detail_matakuliahs (
            id_detail,
            id_matakuliah,
            mata_kuliahs (
            id_matakuliah,
            nama_matakuliah,
            id_semester
            )
        )
        `)
        .eq("id_modul", idModul)
        .maybeSingle()

    if (error) {
        console.error("Gagal ambil modul:", error)
        return
    }

    if (data) {
        setJudul(data.judul_modul)
        setOldFileUrl(data.file_url)

        const mk = (data as any)?.detail_matakuliahs?.mata_kuliahs
        setMataKuliah(mk?.id_matakuliah || "")
        setSemester(mk?.id_semester || "")
    }
  }


  // 🔹 Pilih file manual
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) handleSelectedFile(e.target.files[0])
  }

  // 🔹 Drag & Drop
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) handleSelectedFile(droppedFile)
  }

  const handleSelectedFile = (selectedFile: File) => {
    setFile(selectedFile)
    const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "")
    setJudul(nameWithoutExt)
  }

  const handleUpdate = async () => {
    if (!judul || !mataKuliah || !semester) {
      alert("Semua field wajib diisi!")
      return
    }

    try {
      setLoading(true)

      let fileUrl = oldFileUrl

      // Jika user mengganti file
      if (file) {
        const fileName = `${Date.now()}-${file.name}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("moduls")
          .upload(fileName, file)

        if (uploadError) {
          console.error("Upload error:", uploadError)
          alert("Gagal upload file baru")
          setLoading(false)
          return
        }

        const { data: publicData } = supabase.storage
          .from("moduls")
          .getPublicUrl(uploadData?.path || "")
        fileUrl = publicData.publicUrl
      }

      // Ambil id_detail
      const { data: detail, error: detailError } = await supabase
        .from("detail_matakuliahs")
        .select("id_detail")
        .eq("id_matakuliah", mataKuliah)
        .maybeSingle()

      if (detailError || !detail) {
        alert("Gagal mengambil data detail mata kuliah")
        setLoading(false)
        return
      }

      const id_detail = detail.id_detail

      // Update data modul
      const { error: updateError } = await supabase
        .from("moduls")
        .update({
          id_detail,
          judul_modul: judul,
          file_url: fileUrl,
          uploaded_at: new Date().toISOString(),
        })
        .eq("id_modul", idModul)

      if (updateError) {
        console.error("Update error:", updateError)
        alert("Gagal memperbarui modul: " + updateError.message)
        return
      }

      // ✅ Tutup modal tanpa alert sukses
      onClose()
      onSaved?.()
    } catch (err: any) {
      console.error("Unhandled error:", err)
      alert("Terjadi kesalahan: " + (err.message || JSON.stringify(err)))
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-white w-[420px] rounded-2xl shadow-2xl p-6 border border-gray-200">
        {/* Tombol Close */}
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-black">
          <X size={22} />
        </button>

        <h2 className="text-2xl font-bold text-[#E30613] mb-6 text-center">Edit Modul</h2>

        {/* Form */}
        <div className="space-y-4">
          {/* Judul */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Judul Modul</label>
            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#E30613]"
              placeholder="Masukkan judul modul..."
            />
          </div>

          {/* Mata Kuliah */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Mata Kuliah</label>
            <select
              value={mataKuliah}
              onChange={(e) => setMataKuliah(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#E30613]"
            >
              <option value="">Pilih mata kuliah...</option>
              {mataKuliahList.map((mk) => (
                <option key={mk.id_matakuliah} value={mk.id_matakuliah}>
                  {mk.nama_matakuliah}
                </option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#E30613]"
            >
              <option value="">Pilih semester...</option>
              {semesterList.map((s) => (
                <option key={s.id_semester} value={s.id_semester}>
                  Semester {s.no_semester} ({s.prodis?.nama_prodi || "Tanpa Prodi"})
                </option>
              ))}
            </select>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">File</label>
            {!file ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${
                  isDragging
                    ? "border-[#E30613] bg-red-50"
                    : "border-gray-300 hover:border-[#E30613]"
                }`}
                onClick={() => document.getElementById("editFileInput")?.click()}
              >
                <UploadCloud className="mx-auto text-gray-400 mb-2" size={36} />
                <p className="text-gray-600">
                  {oldFileUrl ? "Ganti file (opsional)" : "Drag & Drop files here"}
                </p>
                <p className="text-sm text-gray-500 mt-1">or</p>
                <button
                  type="button"
                  className="mt-2 px-4 py-1.5 text-sm font-semibold bg-[#E30613] text-white rounded-lg hover:bg-[#C00510]"
                >
                  Browse Files
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between border rounded-lg px-4 py-3 bg-green-50 border-green-300">
                <div className="text-sm text-green-700 font-medium truncate max-w-[280px]">
                  {file.name}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null)
                    const input = document.getElementById("editFileInput") as HTMLInputElement
                    if (input) input.value = ""
                  }}
                  className="text-red-600 hover:text-red-800 transition"
                  title="Hapus file"
                >
                  <X size={20} />
                </button>
              </div>
            )}

            <input id="editFileInput" type="file" onChange={handleFileChange} className="hidden" />
          </div>
        </div>

        {/* Tombol Update */}
        <button
          onClick={handleUpdate}
          disabled={loading}
          className={`w-full mt-6 font-semibold py-2.5 rounded-xl shadow-sm transition 
            ${loading ? "bg-gray-300 text-gray-600" : "bg-[#E30613] hover:bg-[#C00510] text-white"}`}
        >
          {loading ? "Memperbarui..." : "Perbarui"}
        </button>
      </div>
    </div>
  )
}
