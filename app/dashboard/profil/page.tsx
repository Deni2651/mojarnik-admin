"use client";

import { useEffect, useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { UserCircle } from "lucide-react";
import { useUser } from "@/components/context/UserContext";
import ProsesModal from "@/components/ProsesModal";

export default function ProfilPage() {
  const supabase = createClientComponentClient();
  const { setUsername, setRoleName } = useUser();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"loading" | "success">("loading");
  const [modalMessage, setModalMessage] = useState("Tunggu Sebentar...");
  const [formData, setFormData] = useState({
    username: "",
    nama: "",
    email: "",
    role: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setShowModal(true);
      setLoading(true);
      try {
        const idUser = localStorage.getItem("id_user");
        if (!idUser) return;

        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("id_user, username, nama, email, id_role")
          .eq("id_user", idUser)
          .maybeSingle();

        if (userError) throw userError;
        if (!userData) return;

        const { data: roleData, error: roleError } = await supabase
          .from("roles")
          .select("nama_role")
          .eq("id_role", userData.id_role)
          .maybeSingle();

        if (roleError) throw roleError;

        const roleName = roleData?.nama_role || "-";

        setUser(userData);
        setFormData({
          username: userData.username || "",
          nama: userData.nama || "",
          email: userData.email || "",
          role: roleName,
        });

        localStorage.setItem("username", userData.username);
        localStorage.setItem("roleName", roleName);
        setUsername(userData.username);
        setRoleName(roleName);
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
        setShowModal(false);
      }
    };

    fetchProfile();
  }, [supabase, setUsername, setRoleName]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user) return;
    setModalType("loading");
    setModalMessage("Menyimpan perubahan...");
    setShowModal(true);

    try {
      const { data, error } = await supabase
        .from("users")
        .update({
          username: formData.username.trim(),
          nama: formData.nama.trim(),
          email: formData.email.trim(),
        })
        .eq("id_user", user.id_user)
        .select();

      if (error) throw error;

      const updatedUser = data?.[0];
      if (updatedUser) {
        setUser(updatedUser);
        setFormData({
          ...formData,
          username: updatedUser.username,
          nama: updatedUser.nama,
          email: updatedUser.email,
        });

        localStorage.setItem("username", updatedUser.username);
        localStorage.setItem("email", updatedUser.email || "");
        setUsername(updatedUser.username);
      }

      setModalType("success");
      setModalMessage("Profil berhasil diperbarui!");
      setTimeout(() => setShowModal(false), 1500);
    } catch (err) {
      console.error("Gagal update:", err);
      setModalType("success");
      setModalMessage("Gagal memperbarui profil.");
      setTimeout(() => setShowModal(false), 1500);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <Card className="w-full max-w-lg shadow-xl border-t-4 border-red-500">
        <CardHeader className="flex flex-col items-center gap-2">
          <UserCircle className="w-16 h-16 text-red-600" />
          <CardTitle className="text-xl font-semibold">Profil Pengguna</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4 mt-4">
          <div>
            <Label htmlFor="username">Username</Label>
            <Input id="username" name="username" value={formData.username} onChange={handleChange} />
          </div>
          <div>
            <Label htmlFor="nama">Nama Lengkap</Label>
            <Input id="nama" name="nama" value={formData.nama} onChange={handleChange} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
          </div>
          <div>
            <Label htmlFor="role">Role</Label>
            <Input id="role" name="role" value={formData.role} readOnly className="bg-gray-100" />
          </div>
        </CardContent>

        <CardFooter className="flex justify-end">
          <Button onClick={handleSave} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white">
            {loading ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </CardFooter>
      </Card>

      <ProsesModal open={showModal} type={modalType} message={modalMessage} />
    </div>
  );
}
