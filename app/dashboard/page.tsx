"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import {
  Book,
  Download,
  Eye,
  GraduationCap,
  Users,
  BookOpen,
  Building2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const role = searchParams.get("role");

  const [stats, setStats] = useState({
    jurusan: 0,
    prodi: 0,
    dosen: 0,
    matkul: 0,
    modul: 0,
    unduh: 0,
    dilihat: 0,
  });

  const [chartData, setChartData] = useState<
    { nama_matakuliah: string; total_modul: number }[]
  >([]);

  useEffect(() => {
    fetchData();

    const channel = supabase
      .channel("public:realtime_all")
      .on("postgres_changes", { event: "*", schema: "public" }, () =>
        fetchData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchData = async () => {
    try {
      const [
        { count: jurusan, error: errJurusan },
        { count: prodi, error: errProdi },
        { count: dosen, error: errDosen },
        { count: matkul, error: errMatkul },
        { count: modul, error: errModul },
      ] = await Promise.all([
        supabase.from("jurusans").select("*", { count: "exact", head: true }),
        supabase.from("prodis").select("*", { count: "exact", head: true }),
        supabase.from("dosens").select("*", { count: "exact", head: true }),
        supabase
          .from("mata_kuliahs")
          .select("*", { count: "exact", head: true }),
        supabase.from("moduls").select("*", { count: "exact", head: true }),
      ]);

      // Ambil data modul per mata kuliah (buat grafik)
      const { data: modulData, error: errModulList } = await supabase.from(
        "moduls"
      ).select(`
          id_modul,
          detail_matakuliahs (
            mata_kuliahs (
              nama_matakuliah
            )
          )
        `);

      if (
        errJurusan ||
        errProdi ||
        errDosen ||
        errMatkul ||
        errModul ||
        errModulList
      ) {
        console.warn(
          "Supabase warning:",
          errJurusan ||
            errProdi ||
            errDosen ||
            errMatkul ||
            errModul ||
            errModulList
        );
      }

      // Proses data untuk grafik batang
      const countPerMatkul: Record<string, number> = {};
      (modulData || []).forEach((m: any) => {
        const nama =
          m.detail_matakuliahs?.mata_kuliahs?.nama_matakuliah || "Tanpa Nama";
        countPerMatkul[nama] = (countPerMatkul[nama] || 0) + 1;
      });

      const formattedChart = Object.entries(countPerMatkul).map(
        ([nama, total]) => ({
          nama_matakuliah: nama,
          total_modul: total,
        })
      );

      setStats({
        jurusan: jurusan ?? 0,
        prodi: prodi ?? 0,
        dosen: dosen ?? 0,
        matkul: matkul ?? 0,
        modul: modul ?? 0,
        unduh: 2345,
        dilihat: 3456,
      });
      setChartData(formattedChart);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  // ========================= ADMIN PRODI =========================
  if (role === "prodi") {
    const statsProdi = [
      { label: "Total Modul", value: stats.modul, icon: Book },
      { label: "Total Unduh", value: stats.unduh, icon: Download },
      { label: "Total Dilihat", value: stats.dilihat, icon: Eye },
    ];

    return (
      <div className="flex flex-col gap-8">
        <h1 className="text-4xl font-bold text-red-600">Dashboard Prodi</h1>

        {/* Kartu Statistik */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statsProdi.map((s) => (
            <Card
              key={s.label}
              className="bg-white shadow-md hover:shadow-lg border border-gray-100 rounded-xl"
            >
              <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mb-3">
                  <s.icon className="w-7 h-7 text-red-600" />
                </div>
                <p className="text-lg font-semibold text-red-600">{s.label}</p>
                <p className="text-3xl font-bold text-gray-800">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Grafik Statistik Modul */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="font-semibold text-gray-700 mb-4">
            Grafik Jumlah Modul per Mata Kuliah
          </h2>

          {chartData.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              <span>Tidak ada data untuk ditampilkan</span>
            </div>
          ) : (
            <div className="w-full h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 30, left: 10, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="nama_matakuliah"
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                    height={70}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="total_modul"
                    fill="#E30613"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ========================= DOSEN =========================
  if (role === "dosen") {
    const statsDosen = [
      { label: "Total Dosen", value: stats.dosen, icon: Users },
      { label: "Modul (PDF)", value: stats.modul, icon: Book },
    ];

    return (
      <div className="flex flex-col gap-8">
        <h1 className="text-4xl font-bold text-red-600">Dashboard Dosen</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {statsDosen.map((s) => (
            <Card
              key={s.label}
              className="bg-white shadow-md hover:shadow-lg border border-gray-100 rounded-xl"
            >
              <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mb-3">
                  <s.icon className="w-7 h-7 text-red-600" />
                </div>
                <p className="text-lg font-semibold text-red-600">{s.label}</p>
                <p className="text-3xl font-bold text-gray-800">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // ========================= ADMIN SISTEM =========================
  const statsSistem = [
    { label: "Jurusan", value: stats.jurusan, icon: Building2 },
    { label: "Program Studi", value: stats.prodi, icon: GraduationCap },
    { label: "Dosen", value: stats.dosen, icon: Users },
    { label: "Mata Kuliah", value: stats.matkul, icon: BookOpen },
    { label: "Modul (PDF)", value: stats.modul, icon: Book },
  ];

  // Data untuk diagram batang (statistik keseluruhan)
  const barChartData = [
    { kategori: "Jurusan", total: stats.jurusan },
    { kategori: "Program Studi", total: stats.prodi },
    { kategori: "Dosen", total: stats.dosen },
    { kategori: "Mata Kuliah", total: stats.matkul },
    { kategori: "Modul", total: stats.modul },
    { kategori: "Unduhan", total: stats.unduh },
    { kategori: "Dilihat", total: stats.dilihat },
  ];

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-4xl font-bold text-red-600">
        Dashboard Admin Sistem
      </h1>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {statsSistem.map((s) => (
          <Card
            key={s.label}
            className="bg-white shadow-md hover:shadow-lg border border-gray-100 rounded-xl"
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mb-3">
                <s.icon className="w-7 h-7 text-red-600" />
              </div>
              <p className="text-lg font-semibold text-red-600">{s.label}</p>
              <p className="text-3xl font-bold text-gray-800">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Diagram Batang Statistik Penggunaan Sistem */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="font-semibold text-gray-700 mb-4">
          Statistik Penggunaan Sistem
        </h2>

        {barChartData.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-gray-400">
            <span>Tidak ada data untuk ditampilkan</span>
          </div>
        ) : (
          <div className="w-full h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barChartData}
                margin={{ top: 10, right: 30, left: 10, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="kategori"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  height={50}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#E30613" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
