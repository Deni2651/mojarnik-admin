"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import Header from "@/components/header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export default function LoginSystem() {
  const [role, setRole] = useState<"prodi" | "sistem">("prodi")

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
      <Card className="relative z-10 w-[420px] px-10 py-8 bg-white/90 shadow-lg rounded-2xl">
        <h1 className="text-center text-3xl font-bold text-red-600 mb-6">
          LOGIN
        </h1>

        {/* Toggle Role */}
        <div className="relative flex mb-8 rounded-full bg-gray-200">
          <div
            className={cn(
              "absolute top-0 left-0 h-full w-1/2 rounded-full bg-red-600 transition-all duration-300",
              role === "sistem" && "translate-x-full"
            )}
          />
          <button
            type="button"
            onClick={() => setRole("prodi")}
            className={cn(
              "relative z-10 flex-1 py-2 text-center font-semibold transition-colors",
              role === "prodi" ? "text-white" : "text-gray-600"
            )}
          >
            PRODI
          </button>
          <button
            type="button"
            onClick={() => setRole("sistem")}
            className={cn(
              "relative z-10 flex-1 py-2 text-center font-semibold transition-colors",
              role === "sistem" ? "text-white" : "text-gray-600"
            )}
          >
            SISTEM
          </button>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4">
          <Input
            type="text"
            placeholder="Username"
            className="h-12 rounded-md border-gray-300 focus-visible:ring-red-600"
          />
          <Input
            type="password"
            placeholder="Password"
            className="h-12 rounded-md border-gray-300 focus-visible:ring-red-600"
          />
          <Button
            asChild
            className="mt-4 h-12 w-full bg-red-600 text-white font-bold text-lg hover:bg-gray-300 hover:text-red-600"
          >
            {/* kirim role ke dashboard */}
            <Link href={`/dashboard?role=${role}`}>LOGIN</Link>
          </Button>
        </form>
      </Card>

      {/* Gambar background */}
      <Image
        src="/gedung3.png"
        alt="Gedung"
        fill
        priority
        className="absolute bottom-0 right-0 object-cover object-bottom z-0"
      />
    </main>
  )
}
