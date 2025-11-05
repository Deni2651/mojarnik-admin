"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function TambahDosenMatakuliah({
  onClose,
  jurusanList,
  prodiList,
  semesterList,
  matkulList,
  dosenList,
  onSuccess,
}: {
  onClose: () => void;
  jurusanList: any[];
  prodiList: any[];
  semesterList: any[];
  matkulList: any[];
  dosenList: any[];
  onSuccess?: () => void;
}) {
  const [selectedJurusan, setSelectedJurusan] = useState("");
  const [selectedProdi, setSelectedProdi] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedMatkul, setSelectedMatkul] = useState("");
  const [selectedDosen, setSelectedDosen] = useState("");
  const [kelas, setKelas] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredProdi = selectedJurusan
    ? prodiList.filter((p) => p.id_jurusan === selectedJurusan)
    : [];

  const filteredSemester = selectedProdi
    ? semesterList.filter((s) => s.id_prodi === selectedProdi)
    : [];

  const filteredMatkul = selectedSemester
    ? matkulList.filter((m) => m.id_semester === selectedSemester)
    : [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMatkul || !selectedDosen || !kelas) {
      alert("Semua field harus diisi!");
      return;
    }

    setLoading(true);

    // Ambil id terakhir buat generate ID baru
    const { data: lastData } = await supabase
      .from("detail_matakuliahs")
      .select("id_detail")
      .order("id_detail", { ascending: false })
      .limit(1);

    let newId = "DT001";
    if (lastData && lastData.length > 0) {
      const lastIdNum = parseInt(lastData[0].id_detail.replace("DT", "")) || 0;
      newId = `DT${(lastIdNum + 1).toString().padStart(3, "0")}`;
    }

    // Insert data baru
    const { error } = await supabase.from("detail_matakuliahs").insert([
      {
        id_detail: newId,
        id_matakuliah: selectedMatkul,
        id_dosen: selectedDosen,
        kelas,
      },
    ]);

    setLoading(false);

    if (error) {
      console.error(error);
      alert("Gagal menambahkan data!\n\n" + error.message);
    } 
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-[460px] rounded-2xl shadow-lg relative p-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-black"
        >
          <X size={22} />
        </button>

        <h2 className="text-xl font-bold text-center mb-4">Tambah Dosen MK</h2>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Jurusan */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Pilih Jurusan
            </label>
            <select
              value={selectedJurusan}
              onChange={(e) => {
                setSelectedJurusan(e.target.value);
                setSelectedProdi("");
                setSelectedSemester("");
                setSelectedMatkul("");
              }}
              className="w-full bg-gray-200 rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="">- Pilih Jurusan -</option>
              {jurusanList.map((j) => (
                <option key={j.id_jurusan} value={j.id_jurusan}>
                  {j.nama_jurusan}
                </option>
              ))}
            </select>
          </div>

          {/* Prodi */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Pilih Prodi
            </label>
            <select
              value={selectedProdi}
              onChange={(e) => {
                setSelectedProdi(e.target.value);
                setSelectedSemester("");
                setSelectedMatkul("");
              }}
              disabled={!selectedJurusan}
              className="w-full bg-gray-200 rounded-md px-3 py-2 focus:outline-none disabled:opacity-50"
            >
              <option value="">- Pilih Prodi -</option>
              {filteredProdi.map((p) => (
                <option key={p.id_prodi} value={p.id_prodi}>
                  {p.nama_prodi}
                </option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Pilih Semester
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => {
                setSelectedSemester(e.target.value);
                setSelectedMatkul("");
              }}
              disabled={!selectedProdi}
              className="w-full bg-gray-200 rounded-md px-3 py-2 focus:outline-none disabled:opacity-50"
            >
              <option value="">- Pilih Semester -</option>
              {filteredSemester.map((s) => (
                <option key={s.id_semester} value={s.id_semester}>
                  Semester {s.no_semester}
                </option>
              ))}
            </select>
          </div>

          {/* Mata Kuliah */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Nama Mata Kuliah
            </label>
            <select
              value={selectedMatkul}
              onChange={(e) => setSelectedMatkul(e.target.value)}
              disabled={!selectedSemester}
              className="w-full bg-gray-200 rounded-md px-3 py-2 focus:outline-none disabled:opacity-50"
            >
              <option value="">- Pilih Mata Kuliah -</option>
              {filteredMatkul.map((m) => (
                <option key={m.id_matakuliah} value={m.id_matakuliah}>
                  {m.nama_matakuliah}
                </option>
              ))}
            </select>
          </div>

          {/* Kelas */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Kode Kelas
            </label>
            <select
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="w-full bg-gray-200 rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="">- Pilih Kelas -</option>
              {["A", "B", "C", "D", "E"].map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          {/* Dosen */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Dosen Pengampu
            </label>
            <select
              value={selectedDosen}
              onChange={(e) => setSelectedDosen(e.target.value)}
              className="w-full bg-gray-200 rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="">- Pilih Dosen -</option>
              {dosenList.map((d) => (
                <option key={d.id_dosen} value={d.id_dosen}>
                  {d.nama_dosen}
                </option>
              ))}
            </select>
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
  );
}
