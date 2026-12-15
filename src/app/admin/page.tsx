import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Car,
  ClipboardList,
  Clock,
  DollarSign,
  TrendingUp,
  Users,
} from "lucide-react";
import { getDashboardAnalytics } from "@/lib/actions/bookingActions";
import { formatCompactCurrency, formatCurrency, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const analytics = await getDashboardAnalytics();
  const { kpis, statusDistribution, monthlyRevenue, topCars, recentBookings } = analytics;

  const maxMonthlyRevenue = Math.max(...monthlyRevenue.map((m) => m.revenue), 1);
  const totalStatusCount = Math.max(
    statusDistribution.reduce((acc, s) => acc + s.count, 0),
    1,
  );

  const statusBarColors: Record<string, string> = {
    Pending: "bg-amber-500",
    Active: "bg-blue-500",
    Completed: "bg-emerald-500",
    Cancelled: "bg-rose-500",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Operations Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time fleet metrics, revenue performance, and reservation pipeline.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/cars"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Car className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Manage Fleet
          </Link>
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <ClipboardList className="h-4 w-4" />
            Review Bookings
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Realized Revenue
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(kpis.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            From Active & Completed trips
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fleet Utilization
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {kpis.utilizationRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {kpis.availableCars} ready · {kpis.rentedCars} rented · {kpis.maintenanceCars} service
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pending Approvals
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {kpis.pendingBookings}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {kpis.activeBookings} currently on-road
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Customers & Routes
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {kpis.customerCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {kpis.routeCount} routes & {kpis.totalBookings} bookings
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Revenue Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                6-Month Revenue Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aggregated from active and completed reservations
              </p>
            </div>
          </div>

          <div className="mt-8 grid h-52 grid-cols-6 items-end gap-3 sm:gap-5">
            {monthlyRevenue.map((item) => {
              const heightPct = Math.max(
                item.revenue > 0 ? Math.round((item.revenue / maxMonthlyRevenue) * 100) : 4,
                4,
              );
              return (
                <div
                  key={item.month}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {item.revenue > 0 ? formatCompactCurrency(item.revenue) : "–"}
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      title={`${item.month}: ${formatCurrency(item.revenue)}`}
                      className={
                        item.revenue > 0
                          ? "w-full rounded-t-lg bg-gradient-to-t from-blue-600 to-indigo-500 transition-all hover:opacity-90"
                          : "w-full rounded-t-lg bg-slate-100 dark:bg-slate-800"
                      }
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Distribution & Fleet Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Booking Pipeline</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Distribution by reservation lifecycle stage
          </p>

          <div className="mt-6 space-y-4">
            {statusDistribution.map((s) => {
              const pct = Math.round((s.count / totalStatusCount) * 100);
              return (
                <div key={s.status}>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-700 dark:text-slate-300">{s.status}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {s.count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full ${statusBarColors[s.status] ?? "bg-blue-500"}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Bookings & Top Performing Vehicles */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Bookings</h2>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {recentBookings.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No bookings recorded yet.</p>
            ) : (
              recentBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                        {b.bookingCode}
                      </span>
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {b.customer.name}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {b.car.brand.name} {b.car.model} · {b.route.origin} → {b.route.destination} ·{" "}
                      {formatDate(b.startDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatCurrency(b.totalAmount)}
                    </span>
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Top Performing Vehicles
            </h2>
            <Link
              href="/admin/cars"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              All cars
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {topCars.map((car) => (
              <div key={car.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {car.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {car.bookings} {car.bookings === 1 ? "reservation" : "reservations"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCompactCurrency(car.revenue)}
                  </span>
                  <StatusBadge status={car.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
