"use client";

import Link from "next/link";
import { TreePine } from "lucide-react";

export function Header() {
  return (
    <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <TreePine className="h-8 w-8 text-green-700" />
          <div>
            <h1 className="font-bold text-lg text-green-800">Forest Tender Validation</h1>
            <p className="text-xs text-gray-500">Chhattisgarh Forest Department</p>
          </div>
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm text-gray-600 hover:text-green-700 transition-colors"
          >
            Home
          </Link>
          <Link
            href="/validate"
            className="text-sm bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-800 transition-colors"
          >
            Start Validation
          </Link>
        </nav>
      </div>
    </header>
  );
}
