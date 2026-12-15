"use client";

import { Car, Calendar, MapPin, CreditCard, User, Printer, FileText } from "lucide-react";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { calculateRentalDays } from "@/lib/domain/booking";
import { StatusBadge } from "@/components/ui/StatusBadge";

export interface ReceiptBooking {
  id: string;
  bookingCode: string;
  startDate: Date | string;
  endDate: Date | string;
  totalAmount: number;
  status: string;
  notes?: string | null;
  createdAt: Date | string;
  customer: {
    name: string;
    phone: string;
    address: string;
    identityNumber: string;
  };
  car: {
    model: string;
    year: number;
    registrationNumber: string;
    dailyRate: number;
    transmission: string;
    seats: number;
    brand: { name: string };
  };
  route: {
    origin: string;
    destination: string;
    basePrice: number;
  };
  paymentType: {
    name: string;
  };
}

export function BookingReceipt({
  booking,
  showPrintButton = true,
}: {
  booking: ReceiptBooking;
  showPrintButton?: boolean;
}) {
  const days = calculateRentalDays(booking.startDate, booking.endDate);
  const rentalSubtotal = booking.car.dailyRate * days;

  return (
    <div className="print-card rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Drive<span className="text-blue-600 dark:text-blue-400">Ops</span> Rental
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Official Reservation Receipt
              </p>
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="inline-flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              {booking.bookingCode}
            </span>
            <StatusBadge status={booking.status} />
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Issued {formatDateTime(booking.createdAt)}
          </p>
        </div>
      </div>

      {/* Details Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <User className="h-3.5 w-3.5" />
            Customer Details
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{booking.customer.name}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{booking.customer.phone}</p>
            <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              ID: {booking.customer.identityNumber}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {booking.customer.address}
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Car className="h-3.5 w-3.5" />
            Vehicle & Schedule
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">
              {booking.car.brand.name} {booking.car.model} ({booking.car.year})
            </p>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Plate: {booking.car.registrationNumber} · {booking.car.transmission} ·{" "}
              {booking.car.seats} Seats
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-200">
              <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>
                {booking.route.origin} → {booking.route.destination}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>
                {formatDate(booking.startDate)} – {formatDate(booking.endDate)} ({days}{" "}
                {days === 1 ? "day" : "days"})
              </span>
            </div>
          </div>
        </div>
      </div>

      {booking.notes && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            <strong className="font-semibold">Notes:</strong> {booking.notes}
          </span>
        </div>
      )}

      {/* Pricing Summary */}
      <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>
              Vehicle Rental ({formatCurrency(booking.car.dailyRate)} × {days}{" "}
              {days === 1 ? "day" : "days"})
            </span>
            <span className="font-medium">{formatCurrency(rentalSubtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>
              Route Fee ({booking.route.origin} → {booking.route.destination})
            </span>
            <span className="font-medium">{formatCurrency(booking.route.basePrice)}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5" />
              Payment Method
            </span>
            <span className="font-medium">{booking.paymentType.name}</span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
            <span>Total Amount</span>
            <span className="text-lg text-blue-600 dark:text-blue-400">
              {formatCurrency(booking.totalAmount)}
            </span>
          </div>
        </div>
      </div>

      {showPrintButton && (
        <div className="mt-6 flex justify-end no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      )}
    </div>
  );
}
