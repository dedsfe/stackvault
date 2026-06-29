"use client";

import { Search } from "lucide-react";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
};

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="relative block w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7a7a70]" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar ferramentas, tags ou categorias"
        className="h-10 w-full rounded-md border border-[#d8d8cc] bg-white pl-10 pr-3 text-sm text-[#1f1f1f] outline-none transition placeholder:text-[#7a7a70] focus:border-[#ff5a1f] focus:ring-2 focus:ring-[#ffcab3]"
      />
    </label>
  );
}
