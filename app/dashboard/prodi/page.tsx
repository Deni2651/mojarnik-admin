"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Pencil, Trash2, X } from "lucide-react";
import TambahProdi from "@/components/TambahProdi";
import EditProdi from "@/components/EditProdi";
import LoadingModal from "@/components/LoadingModal";

export default function ProdiPage() {
  const [prodi, setProdi] = useState<
    {
      id_prodi: string;
      kode_prodi: string;
      nama_prodi: string;
      jenjang: string;
      id_jurusan: string;
      deskripsi_prodi: string;
    }[]
  >([]);

  const [jurusan, setJurusan] = useState<
    { id_jurusan: string; nama_jurusan: string }[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterBy, setFilterBy] = useState("kode_prodi");
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProdi, setSelectedProdi] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchProdi();
    fetchJurusan();

    const channel = supabase
      .channel("public:prodis")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "prodis" },
        () => fetchProdi()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchProdi = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("prodis")
      .select("*")
      .order("id_prodi", { ascending: true });

    if (error) console.error("Error:", error);
    else setProdi(data || []);
    setTimeout(() => setLoading(false), 700);
  };

  const fetchJurusan = async () => {
    const { data, error } = await supabase
      .from("jurusans")
      .select("id_jurusan, nama_jurusan")
      .order("id_jurusan", { ascending: true });

    if (error) console.error("Error jurusan:", error);
    else setJurusan(data || []);
  };

  // 🔎 Filter pencarian
  const filtered = prodi.filter((p) => {
    const val = search.toLowerCase();
    if (filterBy === "kode_prodi")
      return p.kode_prodi.toLowerCase().includes(val);
    if (filterBy === "nama_prodi")
      return p.nama_prodi.toLowerCase().includes(val);
    if (filterBy === "jenjang") return p.jenjang.toLowerCase().includes(val);
    if (filterBy === "deskripsi_prodi")
      return p.deskripsi_prodi?.toLowerCase().includes(val);
    return true;
  });

  // 🗑️ Hapus Prodi
  const handleDelete = async () => {
    if (!selectedProdi) return;
    const { error } = await supabase
      .from("prodis")
      .delete()
      .eq("id_prodi", selectedProdi.id_prodi);

    if (error) console.error(error);
    setShowDeleteConfirm(false);
    setSelectedProdi(null);
  };

  return (
    <div className="flex flex-col">
      {loading && <LoadingModal />}
      {/* Header Merah */}
      <div className="bg-red-600 text-white px-8 py-6 flex justify-between items-center rounded-t-xl">
        <h1 className="text-3xl font-bold">Manajemen Program Studi</h1>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-white text-red-600 font-semibold hover:bg-red-50 rounded-full px-5 py-2"
        >
          + Tambah Program Studi
        </Button>
      </div>

      {/* Konten */}
      <Card className="p-6 mt-0 rounded-t-none shadow-md">
        {/* 🔍 Area Filter */}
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
              <option value="kode_prodi">Kode Prodi</option>
              <option value="nama_prodi">Nama Prodi</option>
              <option value="jenjang">Jenjang</option>
              <option value="deskripsi_prodi">Deskripsi</option>
            </select>
          </div>

          {/* Input cari */}
          <div className="relative w-full md:w-1/3">
            <Input
              placeholder={`Cari berdasarkan ${
                filterBy === "kode_prodi"
                  ? "kode prodi..."
                  : filterBy === "nama_prodi"
                  ? "nama prodi..."
                  : filterBy === "jenjang"
                  ? "jenjang pendidikan..."
                  : "deskripsi prodi..."
              }`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-3 pr-10"
            />
          </div>
        </div>

        {/* Tabel */}
        <div className="overflow-x-auto">
          <table className="min-w-full border-t border-gray-200">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-700 font-semibold">
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Nama Prodi</th>
                <th className="py-3 px-4">Jenjang</th>
                <th className="py-3 px-4">Jurusan</th>
                <th className="py-3 px-4">Deskripsi</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-gray-400">
                    Tidak ada data program studi
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const jur = jurusan.find(
                    (j) => j.id_jurusan === item.id_jurusan
                  );
                  return (
                    <tr
                      key={item.id_prodi}
                      className="border-t border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="py-3 px-4">{item.kode_prodi}</td>
                      <td className="py-3 px-4">{item.nama_prodi}</td>
                      <td className="py-3 px-4">{item.jenjang}</td>
                      <td className="py-3 px-4">
                        {jur ? jur.nama_jurusan : "-"}
                      </td>
                      <td
                        className="py-3 px-4 max-w-xs truncate"
                        title={item.deskripsi_prodi}
                      >
                        {item.deskripsi_prodi || "-"}
                      </td>
                      <td className="py-3 px-4 text-center flex justify-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedProdi(item);
                            setShowEditModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedProdi(item);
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

      {/* Modal Tambah */}
      {showModal && (
        <TambahProdi
          onClose={() => setShowModal(false)}
          jurusanList={jurusan}
          onSuccess={fetchProdi} // ✅ tambahkan ini agar auto-refresh data
        />
      )}

      {/* Modal Edit */}
      {showEditModal && selectedProdi && (
        <EditProdi
          prodi={selectedProdi}
          jurusanList={jurusan}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {/* Konfirmasi Hapus */}
      {showDeleteConfirm && selectedProdi && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-2xl shadow-lg relative p-8 text-center">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-black"
            >
              <X size={22} />
            </button>

            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Yakin ingin menghapus program studi ini?
            </h2>
            <p className="text-gray-600 mb-6">{selectedProdi.nama_prodi}</p>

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
