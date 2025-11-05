"use client"

import { motion } from "framer-motion"

export default function LoadingModal() {
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">
        <div className="flex space-x-2 mb-3">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-3 h-3 bg-red-600 rounded-full"
              animate={{
                y: ["0%", "-50%", "0%"],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>
        <p className="text-gray-700 font-semibold text-sm">Memuat data...</p>
      </div>
    </div>
  )
}
