"use client";

import { useState } from "react";
import Image from "next/image";
import Header from "@/components/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginDosen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const supabase = createClientComponentClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      // Cari berdasarkan username
      let { data: users, error: userError } = await supabase
        .from("users")
        .select("id_user, username, email, password, id_role")
        .eq("username", username)
        .limit(1);

      if ((!users || users.length === 0) && !userError) {
        const res = await supabase
          .from("users")
          .select("id_user, username, email, password, id_role")
          .eq("email", username)
          .limit(1);
        users = res.data;
        userError = res.error;
      }

      if (userError) throw userError;

      if (!users || users.length === 0) {
        setError("Akun tidak ditemukan.");
        return;
      }

      const user = users[0];

      // Verifikasi password
      if (user.password !== password) {
        setError("Password salah.");
        return;
      }

      // Cek apakah role Dosen
      const { data: roles, error: roleError } = await supabase
        .from("roles")
        .select("nama_role")
        .eq("id_role", user.id_role)
        .limit(1);

      if (roleError) throw roleError;

      if (
        !roles ||
        roles.length === 0 ||
        roles[0].nama_role.toLowerCase().trim() !== "dosen"
      ) {
        setError("Akun ini bukan akun dosen.");
        return;
      }

      // Login sukses → simpan data ke localStorage lalu redirect
      localStorage.setItem("id_user", user.id_user);
      localStorage.setItem("username", user.username);
      localStorage.setItem("email", user.email || "");
      localStorage.setItem("roleName", "Dosen");
      localStorage.setItem("role", "dosen");

      router.push(`/dashboard?role=dosen&user=${user.id_user}`);
    } catch (err) {
      console.error("[LOGIN DOSEN] ERROR:", err);
      setError("Terjadi kesalahan saat login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex w-screen h-screen items-center justify-center bg-white overflow-hidden">
      <Header
        showSearch={false}
        className="absolute top-0 left-0 w-full bg-transparent text-black"
      />

      {/* Logo kiri atas */}
      <Image
        src="/logo.png"
        alt="Logo Kiri"
        width={120}
        height={120}
        priority
        className="absolute top-5 left-5 w-[120px] h-auto"
      />

      {/* Kotak login */}
      <Card className="relative z-10 w-[420px] px-10 py-10 bg-red-600/80 rounded-3xl shadow-xl">
        <h1 className="text-center text-4xl font-extrabold text-white mb-6">
          LOGIN DOSEN
        </h1>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <Input
            type="text"
            placeholder="Username atau Email"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="h-12 rounded-md bg-red-100 text-black placeholder:!text-red-600 placeholder:font-semibold border-none focus-visible:ring-2 focus-visible:ring-red-600"
            required
          />

          {/* Input Password */}
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 rounded-md bg-red-100 text-black placeholder:!text-red-600 placeholder:font-semibold border-none focus-visible:ring-2 focus-visible:ring-red-600 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-3 flex items-center text-red-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Pesan error */}
          {error && (
            <p className="text-sm text-center text-yellow-200 font-semibold">
              {error}
            </p>
          )}

          {/* Tombol Login */}
          <Button
            type="submit"
            disabled={loading}
            className={`mt-4 h-12 w-full font-bold text-lg rounded-md transition ${
              loading
                ? "bg-gray-200 text-gray-600 cursor-not-allowed"
                : "bg-white text-red-600 hover:bg-gray-100"
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin" size={20} />
                <span>Memproses...</span>
              </div>
            ) : (
              "LOGIN"
            )}
          </Button>
        </form>
      </Card>

      {/* Background */}
      <Image
        src="/gedung3.png"
        alt="Gedung"
        fill
        priority
        className="absolute bottom-0 right-0 object-cover object-bottom z-0 opacity-70"
      />
    </main>
  );
}
