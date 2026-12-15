import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { HeroSearchBar } from "@/components/storefront/HeroSearchBar";
import { FleetCard } from "@/components/storefront/FleetCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredCars, totalCars, availableCars, routeCount, completedCount] = await Promise.all([
    prisma.car.findMany({
      where: { status: { not: "Maintenance" } },
      include: { brand: true },
      orderBy: [{ status: "asc" }, { dailyRate: "asc" }],
      take: 6,
    }),
    prisma.car.count(),
    prisma.car.count({ where: { status: "Available" } }),
    prisma.route.count(),
    prisma.booking.count({ where: { status: { in: ["Active", "Completed"] } } }),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800/80 dark:bg-slate-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.12),_transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.16),_transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5" />
            Real-Time Fleet Availability & Transparent Pricing
          </div>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Rent the Right Car for Every{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
              Journey & Route
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
            Browse verified vehicles with live schedule conflict protection, instant route-based
            pricing, and printable booking receipts—all synced directly with our fleet operations
            dashboard.
          </p>

          <HeroSearchBar />

          {/* Quick Trust Stats */}
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalCars}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Managed Vehicles
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {availableCars}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Ready to Drive
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{routeCount}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Covered Routes
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{completedCount}+</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Fulfilled Trips
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Fleet */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Curated Fleet
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Popular Vehicles Ready to Book
            </h2>
          </div>
          <Link
            href="/fleet"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Explore full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredCars.map((car) => (
            <FleetCard key={car.id} car={car} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-slate-200 bg-white dark:border-slate-800/80 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Simple Process
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              From Search to Keys in Three Steps
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: CalendarCheck2,
                title: "1. Pick Dates & Vehicle",
                desc: "Filter our real-time catalog by rental dates, vehicle class, transmission, and seating capacity with zero double-booking risk.",
              },
              {
                icon: MapPin,
                title: "2. Select Route & Reserve",
                desc: "Get an immediate, transparent price breakdown combining daily vehicle rate and route fee—verified automatically on the server.",
              },
              {
                icon: ShieldCheck,
                title: "3. Track & Print Receipt",
                desc: "Receive your unique booking code immediately, track approval status online, and print your official rental receipt anytime.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Dual Portal Callout */}
          <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white sm:flex-row dark:border-blue-500/30">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-100">
                <CheckCircle2 className="h-4 w-4" />
                Full-Stack Operations Showcase
              </div>
              <h3 className="mt-2 text-xl font-bold sm:text-2xl">
                Want to inspect the fleet management back-office?
              </h3>
              <p className="mt-1 text-sm text-blue-100">
                Switch to the Admin Portal to manage bookings, view revenue analytics, and control
                vehicle inventory in real time.
              </p>
            </div>
            <Link
              href="/admin"
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-sm transition-transform hover:scale-[1.02]"
            >
              Open Admin Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
