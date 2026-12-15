"use client";

import { useMemo, useState } from "react";
import { Calendar, Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { clsx } from "clsx";
import { CAR_CATEGORIES, hasDateOverlap, TRANSMISSIONS } from "@/lib/domain/booking";
import { FleetCard, FleetCardCar } from "./FleetCard";
import { toDateInputValue } from "@/lib/format";

export interface CatalogCar extends FleetCardCar {
  registrationNumber: string;
  description?: string | null;
  bookings: {
    id: string;
    startDate: string;
    endDate: string;
    status: string;
  }[];
}

interface FleetCatalogClientProps {
  cars: CatalogCar[];
  initialStart?: string;
  initialEnd?: string;
  initialCategory?: string;
}

export function FleetCatalogClient({
  cars,
  initialStart = "",
  initialEnd = "",
  initialCategory = "All",
}: FleetCatalogClientProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory || "All");
  const [transmission, setTransmission] = useState("All");
  const [minSeats, setMinSeats] = useState(0);
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc" | "year_desc">("price_asc");
  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(initialEnd);
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const todayStr = toDateInputValue(new Date());

  const hasValidDateRange = Boolean(startDate && endDate && endDate >= startDate);

  const dateQuery = useMemo(() => {
    if (!hasValidDateRange) return undefined;
    const params = new URLSearchParams();
    params.set("start", startDate);
    params.set("end", endDate);
    return params.toString();
  }, [hasValidDateRange, startDate, endDate]);

  const filteredCars = useMemo(() => {
    return cars
      .map((car) => {
        const hasConflict = hasValidDateRange
          ? car.bookings.some((b) => hasDateOverlap(startDate, endDate, b.startDate, b.endDate))
          : false;
        return { car, hasConflict };
      })
      .filter(({ car, hasConflict }) => {
        if (search.trim()) {
          const q = search.toLowerCase();
          const match =
            car.model.toLowerCase().includes(q) ||
            car.brand.name.toLowerCase().includes(q) ||
            car.category.toLowerCase().includes(q);
          if (!match) return false;
        }
        if (category !== "All" && car.category !== category) return false;
        if (transmission !== "All" && car.transmission !== transmission) return false;
        if (minSeats > 0 && car.seats < minSeats) return false;
        if (onlyAvailable && (car.status === "Maintenance" || hasConflict)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") return a.car.dailyRate - b.car.dailyRate;
        if (sortBy === "price_desc") return b.car.dailyRate - a.car.dailyRate;
        return b.car.year - a.car.year;
      });
  }, [
    cars,
    search,
    category,
    transmission,
    minSeats,
    sortBy,
    startDate,
    endDate,
    onlyAvailable,
    hasValidDateRange,
  ]);

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setTransmission("All");
    setMinSeats(0);
    setSortBy("price_asc");
    setStartDate("");
    setEndDate("");
    setOnlyAvailable(false);
  };

  return (
    <div className="space-y-6">
      {/* Filter Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="lg:col-span-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
              Search Vehicle
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Toyota, Civic, SUV..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Date availability range */}
          <div className="lg:col-span-3">
            <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Pick-up Date
            </label>
            <input
              type="date"
              value={startDate}
              min={todayStr}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (endDate && e.target.value > endDate) setEndDate(e.target.value);
              }}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Return Date
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate || todayStr}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Sort */}
          <div className="lg:col-span-2">
            <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            >
              <option value="price_asc">Lowest Price</option>
              <option value="price_desc">Highest Price</option>
              <option value="year_desc">Newest Year</option>
            </select>
          </div>
        </div>

        {/* Secondary filter row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {["All", ...CAR_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={clsx(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  category === cat
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
              aria-label="Filter by transmission"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="All">All Transmissions</option>
              {TRANSMISSIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={minSeats}
              onChange={(e) => setMinSeats(Number(e.target.value))}
              aria-label="Filter by seats"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value={0}>Any Seats</option>
              <option value={5}>5+ Seats</option>
              <option value={7}>7+ Seats</option>
            </select>

            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Available only
            </label>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
        <p>
          Showing <strong className="text-slate-900 dark:text-white">{filteredCars.length}</strong>{" "}
          {filteredCars.length === 1 ? "vehicle" : "vehicles"}
          {hasValidDateRange && (
            <span className="ml-1 text-blue-600 dark:text-blue-400">
              · Checking real-time availability for {startDate} to {endDate}
            </span>
          )}
        </p>
      </div>

      {/* Grid */}
      {filteredCars.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <Filter className="h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
            No matching vehicles found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Try adjusting your date range, vehicle class, or search keywords.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCars.map(({ car, hasConflict }) => (
            <FleetCard
              key={car.id}
              car={car}
              dateQuery={dateQuery}
              isUnavailableForDates={hasConflict}
            />
          ))}
        </div>
      )}
    </div>
  );
}
