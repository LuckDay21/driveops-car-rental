import { getBookings } from "@/lib/actions/bookingActions";
import { getCars } from "@/lib/actions/carActions";
import { getCustomers } from "@/lib/actions/customerActions";
import { getRoutes } from "@/lib/actions/routeActions";
import { getPaymentTypes } from "@/lib/actions/paymentTypeActions";
import { BookingsManager } from "@/components/admin/BookingsManager";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const [bookings, customers, cars, routes, paymentTypes] = await Promise.all([
    getBookings(),
    getCustomers(),
    getCars(),
    getRoutes(),
    getPaymentTypes(),
  ]);

  const serializedBookings = bookings.map((b) => ({
    ...b,
    startDate: b.startDate.toISOString(),
    endDate: b.endDate.toISOString(),
    createdAt: b.createdAt.toISOString(),
  }));

  return (
    <BookingsManager
      bookings={serializedBookings}
      customers={customers}
      cars={cars}
      routes={routes}
      paymentTypes={paymentTypes}
    />
  );
}
