import { getPublicFleet } from "@/lib/actions/carActions";
import { FleetCatalogClient } from "@/components/storefront/FleetCatalogClient";

export const dynamic = "force-dynamic";

export default async function FleetPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string; end?: string; category?: string }>;
}) {
  const [params, cars] = await Promise.all([searchParams, getPublicFleet()]);

  const serializedCars = cars.map((car) => ({
    ...car,
    bookings: car.bookings.map((b) => ({
      ...b,
      startDate: b.startDate.toISOString(),
      endDate: b.endDate.toISOString(),
    })),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Customer Catalog
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Browse Our Fleet
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Pick your dates to verify real-time vehicle availability and reserve immediately.
        </p>
      </div>

      <FleetCatalogClient
        cars={serializedCars}
        initialStart={params.start}
        initialEnd={params.end}
        initialCategory={params.category}
      />
    </div>
  );
}
