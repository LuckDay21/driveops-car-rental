import Link from "next/link";
import { ArrowRight, Fuel, Settings2, Users } from "lucide-react";
import { CarImage } from "@/components/ui/CarImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency } from "@/lib/format";

export interface FleetCardCar {
  id: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  dailyRate: number;
  status: string;
  imageUrl?: string | null;
  brand: { name: string };
}

export function FleetCard({
  car,
  dateQuery,
  isUnavailableForDates = false,
}: {
  car: FleetCardCar;
  dateQuery?: string;
  isUnavailableForDates?: boolean;
}) {
  const detailHref = dateQuery ? `/fleet/${car.id}?${dateQuery}` : `/fleet/${car.id}`;
  const blocked = car.status === "Maintenance" || isUnavailableForDates;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <CarImage
          src={car.imageUrl}
          alt={`${car.brand.name} ${car.model}`}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-slate-900/75 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-xs">
            {car.category}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          {isUnavailableForDates ? (
            <span className="inline-flex items-center rounded-full bg-rose-600/90 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-xs">
              Booked on Dates
            </span>
          ) : (
            <StatusBadge
              status={car.status}
              className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs"
            />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {car.brand.name} · {car.year}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{car.model}</h3>
          </div>
        </div>

        {/* Spec Pills */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            <span>{car.seats} Seats</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Settings2 className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">{car.transmission}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">{car.fuelType}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <div>
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              {formatCurrency(car.dailyRate)}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400"> / day</span>
          </div>
          <Link
            href={detailHref}
            className={
              blocked
                ? "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                : "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            }
          >
            {blocked ? "View Details" : "Book Now"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
