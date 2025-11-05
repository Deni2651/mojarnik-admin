"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Pencil, Trash2, X } from "lucide-react";
import TambahDosenMatakuliah from "@/components/TambahDosenMatakuliah";
import EditDosenMatakuliah from "@/components/EditDosenMatakuliah";
import LoadingModal from "@/components/LoadingModal";

export default function DosenMatakuliahPage() {
  const [detailMatkul, setDetailMatkul] = useState<any[]>([]);
  const [matakuliah, setMatakuliah] = useState<any[]>([]);
  const [semester, setSemester] = useState<any[]>([]);
  const [prodi, setProdi] = useState<any[]>([]);
  const [dosen, setDosen] = useState<any[]>([]);
  const [jurusan, setJurusan] = useState<any[]>([]);

  const [search, setSearch] = useState("");
  const [filterBy, setFilterBy] = useState("matakuliah");
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();

    const channel = supabase
      .channel("public:detail_matakuliahs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "detail_matakuliahs" },
        fetchAllData
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchAllData() {
    setLoading(true);
    const [detailRes, matkulRes, semesterRes, prodiRes, dosenRes, jurusanRes] =
      await Promise.all([
        supabase
          .from("detail_matakuliahs")
          .select("*")
          .order("id_detail", { ascending: true }),
        supabase.from("mata_kuliahs").select("*"),
        supabase.from("semesters").select("*"),
        supabase.from("prodis").select("*"),
        supabase.from("dosens").select("*"),
        supabase.from("jurusans").select("*"),
      ]);

    if (!detailRes.error) setDetailMatkul(detailRes.data || []);
    if (!matkulRes.error) setMatakuliah(matkulRes.data || []);
    if (!semesterRes.error) setSemester(semesterRes.data || []);
    if (!prodiRes.error) setProdi(prodiRes.data || []);
    if (!dosenRes.error) setDosen(dosenRes.data || []);
    if (!jurusanRes.error) setJurusan(jurusanRes.data || []);
    setTimeout(() => setLoading(false), 700);
  }

  const filtered = detailMatkul.filter((item) => {
    const val = search.toLowerCase();
    const matkul = matakuliah.find(
      (m) => m.id_matakuliah === item.id_matakuliah
    );
    const dosenData = dosen.find((d) => d.id_dosen === item.id_dosen);
    const sem = semester.find((s) => s.id_semester === matkul?.id_semester);

    if (filterBy === "matakuliah")
      return matkul?.nama_matakuliah?.toLowerCase().includes(val);
    if (filterBy === "dosen")
      return dosenData?.nama_dosen?.toLowerCase().includes(val);
    if (filterBy === "semester")
      return sem?.no_semester?.toString().toLowerCase().includes(val);
    if (filterBy === "kelas") return item.kelas?.toLowerCase().includes(val);
    return true;
  });

  async function handleDelete() {
    if (!selectedDetail) return;
    const { error } = await supabase
      .from("detail_matakuliahs")
      .delete()
      .eq("id_detail", selectedDetail.id_detail);
    if (error) console.error(error);
    setShowDeleteConfirm(false);
    setSelectedDetail(null);
  }

  return (
    <div className="flex flex-col">
      {loading && <LoadingModal />}
      {/* Header */}
      <div className="bg-red-600 text-white px-8 py-6 flex justify-between items-center rounded-t-xl">
        <h1 className="text-3xl font-bold">Manajemen Dosen MK</h1>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-white text-red-600 font-semibold hover:bg-red-50 rounded-full px-5 py-2"
        >
          + Tambah Dosen MK
        </Button>
      </div>

      {/* Konten */}
      <Card className="p-6 mt-0 rounded-t-none shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-6 w-full">
          <div className="flex items-center gap-3">
            <span className="font-medium text-gray-700">
              Filter berdasarkan:
            </span>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="bg-red-600 text-white rounded-md px-4 py-2 font-medium cursor-pointer focus:outline-none hover:bg-red-700 transition"
            >
              <option value="matakuliah">Nama Mata Kuliah</option>
              <option value="semester">Semester</option>
              <option value="kelas">Kelas</option>
              <option value="dosen">Dosen Pengampu</option>
            </select>
          </div>

          <div className="relative w-full md:w-1/3">
            <Input
              placeholder={`Cari berdasarkan ${
                filterBy === "matakuliah"
                  ? "nama mata kuliah..."
                  : filterBy === "semester"
                  ? "semester..."
                  : filterBy === "kelas"
                  ? "kelas..."
                  : "nama dosen..."
              }`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-3 pr-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-t border-gray-200">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-700 font-semibold">
                <th className="py-3 px-4">Jurusan</th>
                <th className="py-3 px-4">Prodi</th>
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4">Nama Mata Kuliah</th>
                <th className="py-3 px-4">Kode Kelas</th>
                <th className="py-3 px-4">Dosen Pengampu</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-gray-400">
                    Tidak ada data dosen mata kuliah
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const matkul = matakuliah.find(
                    (m) => m.id_matakuliah === item.id_matakuliah
                  );
                  const sem = semester.find(
                    (s) => s.id_semester === matkul?.id_semester
                  );
                  const prod = prodi.find((p) => p.id_prodi === sem?.id_prodi);
                  const jur = jurusan.find(
                    (j) => j.id_jurusan === prod?.id_jurusan
                  );
                  const dos = dosen.find((d) => d.id_dosen === item.id_dosen);

                  return (
                    <tr
                      key={item.id_detail}
                      className="border-t border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="py-3 px-4">{jur?.nama_jurusan || "-"}</td>
                      <td className="py-3 px-4">{prod?.nama_prodi || "-"}</td>
                      <td className="py-3 px-4">
                        {sem?.no_semester ? `Semester ${sem.no_semester}` : "-"}
                      </td>
                      <td className="py-3 px-4">
                        {matkul?.nama_matakuliah || "-"}
                      </td>
                      <td className="py-3 px-4">{item.kelas}</td>
                      <td className="py-3 px-4">{dos?.nama_dosen || "-"}</td>
                      <td className="py-3 px-4 text-center flex justify-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedDetail(item);
                            setShowEditModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDetail(item);
                            setShowDeleteConfirm(true);
                          }}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && (
        <TambahDosenMatakuliah
          onClose={() => setShowModal(false)}
          jurusanList={jurusan}
          prodiList={prodi}
          semesterList={semester}
          matkulList={matakuliah}
          dosenList={dosen}
          onSuccess={fetchAllData}
        />
      )}

      {showEditModal && selectedDetail && (
        <EditDosenMatakuliah
          detail={selectedDetail}
          jurusanList={jurusan}
          prodiList={prodi}
          semesterList={semester}
          matakuliahList={matakuliah}
          dosenList={dosen}
          onClose={() => setShowEditModal(false)}
          onSuccess={fetchAllData}
        />
      )}

      {showDeleteConfirm && selectedDetail && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-2xl shadow-lg relative p-8 text-center">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-black"
            >
              <X size={22} />
            </button>
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Yakin ingin menghapus data ini?
            </h2>
            <p className="text-gray-600 mb-6">
              ID Detail: {selectedDetail.id_detail}
            </p>
            <div className="flex justify-center gap-3">
              <Button
                onClick={handleDelete}
                className="bg-red-600 text-white font-semibold px-6 py-2 rounded-full hover:bg-red-700"
              >
                Hapus
              </Button>
              <Button
                onClick={() => setShowDeleteConfirm(false)}
                className="bg-gray-200 text-black font-semibold px-6 py-2 rounded-full hover:bg-gray-300"
              >
                Batal
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
