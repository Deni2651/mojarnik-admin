"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";

export default function BackupRestorePage() {
  const [loading, setLoading] = useState(false);

  // urutan relasi induk → anak
  const tables = [
    "jurusans",
    "prodis",
    "semesters",
    "roles",
    "users",
    "dosens",
    "mata_kuliahs",
    "detail_matakuliahs",
    "moduls",
    "sesi_chats",
    "riwayat_chats",
  ];

  // BACKUP DATA
  const handleBackup = async () => {
    try {
      setLoading(true);
      const backupData: Record<string, any[]> = {};

      for (const table of tables) {
        const { data, error } = await supabase.from(table).select("*");
        if (error)
          throw new Error(`Gagal backup tabel ${table}: ${error.message}`);
        backupData[table] = data || [];
      }

      const blob = new Blob([JSON.stringify(backupData, null, 2)], {
        type: "application/json",
      });

      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `backup-sistem-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);

      alert("✅ Backup berhasil! File telah diunduh.");
    } catch (err: any) {
      console.error(err);
      alert("❌ Gagal backup: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // RESTORE DATA
  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      const confirmRestore = confirm(
        "⚠️ Yakin ingin melakukan restore data sistem?\nSemua data lama akan dihapus dan diganti."
      );
      if (!confirmRestore) return;

      const text = await file.text();
      const backupData = JSON.parse(text);

      // 🔹 Bersihkan semua tabel (pakai fungsi RPC SQL)
      console.log("🧹 Menghapus semua tabel dengan TRUNCATE...");
      const { error: truncateError } = await supabase.rpc(
        "truncate_all_tables"
      );
      if (truncateError) {
        console.error("❌ Gagal truncate semua tabel:", truncateError);
        alert("Gagal menghapus semua data sebelum restore.");
        throw truncateError;
      }

      // 🔹 Insert dari induk ke anak
      for (const table of tables) {
        const records = backupData[table];
        if (!Array.isArray(records) || records.length === 0) continue;

        const sanitized = records.map((r: any) => {
          const copy = { ...r };
          delete copy.created_at;
          delete copy.updated_at;
          return copy;
        });

        console.log(
          `📥 Memulihkan tabel ${table} (${sanitized.length} data)...`
        );
        const { error } = await supabase.from(table).insert(sanitized);
        if (error) {
          console.error(`❌ Gagal restore ${table}:`, error);
          alert(`❌ Restore gagal di tabel "${table}": ${error.message}`);
          throw error;
        }

        await new Promise((r) => setTimeout(r, 800));
      }

      alert("✅ Restore berhasil! Semua data sistem telah dipulihkan.");
    } catch (err: any) {
      console.error("❌ Restore error:", err);
      alert("❌ Restore gagal: " + err.message);
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  // UI
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold text-red-600">
        Backup & Restore Data Sistem
      </h1>

      <p className="text-gray-600">
        Gunakan fitur ini untuk mencadangkan (backup) atau memulihkan (restore)
        seluruh data sistem ke/dari file JSON.
      </p>

      <div className="flex flex-wrap gap-4">
        <Button
          onClick={handleBackup}
          disabled={loading}
          className="bg-red-600 hover:bg-red-700 text-white"
        >
          {loading ? "Memproses..." : "Backup Data Sistem"}
        </Button>

        <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg shadow-sm">
          {loading ? "Memproses..." : "Restore Data Sistem"}
          <input
            type="file"
            accept=".json"
            onChange={handleRestore}
            disabled={loading}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
