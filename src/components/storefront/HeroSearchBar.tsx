"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Car, Search } from "lucide-react";
import { CAR_CATEGORIES } from "@/lib/domain/booking";
import { toDateInputValue } from "@/lib/format";

export function HeroSearchBar() {
  const router = useRouter();
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 2);

  const [startDate, setStartDate] = useState(toDateInputValue(today));
  const [endDate, setEndDate] = useState(toDateInputValue(tomorrow));
  const [category, setCategory] = useState("All");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (startDate) params.set("start", startDate);
    if (endDate) params.set("end", endDate);
    if (category !== "All") params.set("category", category);
    router.push(`/fleet?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="flex flex-col text-left">
        <label className="mb-1 flex items-center gap-1.5 px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          Pick-up Date
        </label>
        <input
          type="date"
          value={startDate}
          min={toDateInputValue(today)}
          onChange={(e) => {
            setStartDate(e.target.value);
            if (e.target.value > endDate) setEndDate(e.target.value);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          required
        />
      </div>

      <div className="flex flex-col text-left">
        <label className="mb-1 flex items-center gap-1.5 px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          Return Date
        </label>
        <input
          type="date"
          value={endDate}
          min={startDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          required
        />
      </div>

      <div className="flex flex-col text-left">
        <label className="mb-1 flex items-center gap-1.5 px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Car className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          Vehicle Class
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
        >
          <option value="All">All Categories</option>
          {CAR_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
        >
          <Search className="h-4 w-4" />
          Check Availability
        </button>
      </div>
    </form>
  );
}
