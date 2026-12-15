import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Car, Fuel, Hash, Settings2, ShieldCheck, Users } from "lucide-react";
import { getCarById } from "@/lib/actions/carActions";
import { getRoutes } from "@/lib/actions/routeActions";
import { getPaymentTypes } from "@/lib/actions/paymentTypeActions";
import { CarImage } from "@/components/ui/CarImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CarBookingForm } from "@/components/storefront/CarBookingForm";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CarDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ start?: string; end?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [car, routes, paymentTypes] = await Promise.all([
    getCarById(id),
    getRoutes(),
    getPaymentTypes(),
  ]);

  if (!car) notFound();

  const serializedCar = {
    ...car,
    bookings: car.bookings.map((b) => ({
      ...b,
      startDate: b.startDate.toISOString(),
      endDate: b.endDate.toISOString(),
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/fleet"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Fleet Catalog
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Car Photo & Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-slate-800">
              <CarImage
                src={car.imageUrl}
                alt={`${car.brand.name} ${car.model}`}
                className="h-full w-full"
              />
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                  {car.category}
                </span>
                <StatusBadge
                  status={car.status}
                  className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs"
                />
              </div>
            </div>

            <div className="p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                {car.brand.name} · {car.year}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {car.model}
              </h1>
              {car.description && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {car.description}
                </p>
              )}

              {/* Specs Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Users, label: "Capacity", value: `${car.seats} Seats` },
                  { icon: Settings2, label: "Transmission", value: car.transmission },
                  { icon: Fuel, label: "Fuel Type", value: car.fuelType },
                  { icon: Hash, label: "Plate", value: car.registrationNumber },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <spec.icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {spec.label}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming Booked Dates */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Current Reservation Schedule
              </h2>
            </div>
            {car.bookings.length === 0 ? (
              <div className="mt-3 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span>Completely open! No upcoming reservations on this vehicle.</span>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  The following date windows are currently reserved and automatically protected
                  against double-booking:
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {car.bookings.map((b) => (
                    <span
                      key={b.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <Car className="h-3.5 w-3.5 text-amber-500" />
                      {formatDate(b.startDate)} – {formatDate(b.endDate)} ({b.status})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking Widget */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <CarBookingForm
              car={serializedCar}
              routes={routes}
              paymentTypes={paymentTypes}
              initialStart={query.start}
              initialEnd={query.end}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
