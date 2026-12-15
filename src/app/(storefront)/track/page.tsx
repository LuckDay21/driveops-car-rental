import { prisma } from "@/lib/prisma";
import { getBookingByCode } from "@/lib/actions/bookingActions";
import { TrackBookingClient } from "@/components/storefront/TrackBookingClient";

export const dynamic = "force-dynamic";

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code = "" } = await searchParams;

  const [booking, sampleCodes] = await Promise.all([
    code ? getBookingByCode(code) : Promise.resolve(null),
    prisma.booking.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
      select: { bookingCode: true, status: true },
    }),
  ]);

  const serializedBooking = booking
    ? {
        ...booking,
        startDate: booking.startDate.toISOString(),
        endDate: booking.endDate.toISOString(),
        createdAt: booking.createdAt.toISOString(),
      }
    : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 no-print">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Self-Service Portal
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Track Your Reservation
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Check live rental approval status and download or print your official reservation receipt.
        </p>
      </div>

      <TrackBookingClient
        initialCode={code}
        booking={serializedBooking}
        sampleCodes={sampleCodes}
      />
    </div>
  );
}
