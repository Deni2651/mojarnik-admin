import Header from "@/components/header"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-white to-gray-300">
      <Header
        showSearch={false}
        className="absolute top-0 left-0 w-full bg-transparent text-black"
      />
      <Image
        src="/logo.png"
        alt="Logo Kiri"
        width={120}
        height={120}
        priority
        className="absolute top-5 left-5 w-[120px] h-auto"
      />

      {/* Gedung kanan bawah */}
      <Image
        src="/gedung.png"
        alt="Gedung"
        width={700}
        height={750}
        priority
        className="absolute right-0 bottom-0 w-[700px] h-[750px] object-contain object-bottom
                   max-[1024px]:w-[65%] max-[1024px]:h-auto"
      />

      {/* Konten kiri */}
      <section className="absolute left-[7%] top-1/2 -translate-y-1/2 text-white">
        <h1
          className="font-extrabold text-red-600 text-[80px] leading-[90px] mb-12 tracking-tight
                     max-[1024px]:text-[12vw] max-[1024px]:leading-[1.1]"
        >
          MOJARNIK
        </h1>

        <div className="flex flex-col gap-4">
          <Button
            asChild
            className="flex items-center justify-center w-[360px] h-[70px] rounded-md
                       bg-red-600 text-white text-[20px]
                       hover:bg-gray-300 hover:text-red-600
                       max-[1024px]:w-1/2 max-[1024px]:h-[12vw] max-[1024px]:text-[3vw]"
          >
            <Link href="/login/system">LOGIN SEBAGAI ADMIN</Link>
          </Button>

          <Button
            asChild
            className="flex items-center justify-center w-[360px] h-[70px] rounded-md
                       bg-red-600 text-white text-[20px]
                       hover:bg-gray-300 hover:text-red-600
                       max-[1024px]:w-1/2 max-[1024px]:h-[12vw] max-[1024px]:text-[3vw]"
          >
            <Link href="/login/dosen">LOGIN SEBAGAI DOSEN</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}
