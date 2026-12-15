"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { createStorefrontBooking } from "@/lib/actions/bookingActions";
import { calculateBookingTotal, hasDateOverlap } from "@/lib/domain/booking";
import { formatCurrency, formatDate, toDateInputValue } from "@/lib/format";
import type { FieldErrors } from "@/lib/validations";

interface CarBookingFormProps {
  car: {
    id: string;
    model: string;
    dailyRate: number;
    status: string;
    brand: { name: string };
    bookings: { id: string; startDate: string; endDate: string; status: string }[];
  };
  routes: { id: string; origin: string; destination: string; basePrice: number }[];
  paymentTypes: { id: string; name: string }[];
  initialStart?: string;
  initialEnd?: string;
}

export function CarBookingForm({
  car,
  routes,
  paymentTypes,
  initialStart,
  initialEnd,
}: CarBookingFormProps) {
  const today = new Date();
  const defaultEnd = new Date(today);
  defaultEnd.setDate(today.getDate() + 2);

  const [routeId, setRouteId] = useState(routes[0]?.id ?? "");
  const [paymentTypeId, setPaymentTypeId] = useState(paymentTypes[0]?.id ?? "");
  const [startDate, setStartDate] = useState(initialStart || toDateInputValue(today));
  const [endDate, setEndDate] = useState(initialEnd || toDateInputValue(defaultEnd));
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerIdentityNumber, setCustomerIdentityNumber] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [confirmed, setConfirmed] = useState<{
    bookingCode: string;
    totalAmount: number;
  } | null>(null);

  const selectedRoute = routes.find((r) => r.id === routeId);

  const conflictingBooking = useMemo(() => {
    if (!startDate || !endDate || endDate < startDate) return null;
    return (
      car.bookings.find((b) => hasDateOverlap(startDate, endDate, b.startDate, b.endDate)) ?? null
    );
  }, [car.bookings, startDate, endDate]);

  const breakdown = useMemo(() => {
    if (!selectedRoute || !startDate || !endDate || endDate < startDate) return null;
    return calculateBookingTotal({
      dailyRate: car.dailyRate,
      basePrice: selectedRoute.basePrice,
      startDate,
      endDate,
    });
  }, [car.dailyRate, selectedRoute, startDate, endDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});
    setIsSubmitting(true);

    const res = await createStorefrontBooking({
      carId: car.id,
      routeId,
      paymentTypeId,
      startDate,
      endDate,
      customerName,
      customerPhone,
      customerIdentityNumber,
      customerAddress,
      notes,
    });

    setIsSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error);
      setFieldErrors(res.fieldErrors ?? {});
      toast.error(res.error);
      return;
    }

    toast.success(`Reservation ${res.data.bookingCode} submitted!`);
    setConfirmed({
      bookingCode: res.data.bookingCode,
      totalAmount: res.data.totalAmount,
    });
  };

  if (car.status === "Maintenance") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/30 dark:bg-amber-500/10">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <h3 className="font-semibold text-amber-900 dark:text-amber-300">
              Vehicle Currently Under Maintenance
            </h3>
            <p className="mt-1 text-sm text-amber-800/80 dark:text-amber-200/80">
              This vehicle is undergoing scheduled servicing and cannot be reserved right now.
              Please browse other available vehicles in our fleet.
            </p>
            <Link
              href="/fleet"
              className="mt-4 inline-flex items-center rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Browse Available Fleet
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs dark:border-emerald-500/30 dark:bg-slate-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
          Reservation Submitted!
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Your booking is currently <strong>Pending</strong> approval from our operations desk. Save
          your booking code below to track status or print your receipt.
        </p>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Your Booking Code
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="font-mono text-2xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
              {confirmed.bookingCode}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(confirmed.bookingCode);
                toast.success("Booking code copied!");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Verified Total:{" "}
            <strong className="text-slate-900 dark:text-white">
              {formatCurrency(confirmed.totalAmount)}
            </strong>
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href={`/track?code=${encodeURIComponent(confirmed.bookingCode)}`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Track & Print Receipt
            <ExternalLink className="h-4 w-4" />
          </Link>
          <Link
            href="/fleet"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Back to Fleet
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Reserve This Vehicle</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Instant server-validated availability & pricing
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
            {formatCurrency(car.dailyRate)}
          </p>
          <p className="text-[11px] text-slate-500">per day</p>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {conflictingBooking && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Dates conflict with an existing reservation ({formatDate(conflictingBooking.startDate)}{" "}
            – {formatDate(conflictingBooking.endDate)}). Please select different dates.
          </span>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {/* Dates */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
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
              required
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Return Date
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
            {fieldErrors.endDate && (
              <p className="mt-1 text-xs text-rose-500">{fieldErrors.endDate[0]}</p>
            )}
          </div>
        </div>

        {/* Route & Payment */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Trip Route
            </label>
            <select
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
              required
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            >
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.origin} → {r.destination} (+{formatCurrency(r.basePrice)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <CreditCard className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Payment Method
            </label>
            <select
              value={paymentTypeId}
              onChange={(e) => setPaymentTypeId(e.target.value)}
              required
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            >
              {paymentTypes.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  {pt.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Customer Info */}
        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Driver / Renter Information
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Andi Pratama"
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
              {fieldErrors.customerName && (
                <p className="mt-1 text-xs text-rose-500">{fieldErrors.customerName[0]}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0812-3456-7890"
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
              {fieldErrors.customerPhone && (
                <p className="mt-1 text-xs text-rose-500">{fieldErrors.customerPhone[0]}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Identity Number (KTP / SIM)
              </label>
              <input
                type="text"
                value={customerIdentityNumber}
                onChange={(e) => setCustomerIdentityNumber(e.target.value)}
                placeholder="317401..."
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
              {fieldErrors.customerIdentityNumber && (
                <p className="mt-1 text-xs text-rose-500">
                  {fieldErrors.customerIdentityNumber[0]}
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Residential / Pickup Address
              </label>
              <input
                type="text"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Jl. Sudirman No. 10, Jakarta"
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
              {fieldErrors.customerAddress && (
                <p className="mt-1 text-xs text-rose-500">{fieldErrors.customerAddress[0]}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Special Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Child seat, morning delivery, etc."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Live Price Breakdown */}
        {breakdown && (
          <div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>
                {formatCurrency(breakdown.dailyRate)} × {breakdown.days}{" "}
                {breakdown.days === 1 ? "day" : "days"}
              </span>
              <span>{formatCurrency(breakdown.rentalSubtotal)}</span>
            </div>
            <div className="mt-1.5 flex justify-between text-slate-600 dark:text-slate-400">
              <span>Route Fee</span>
              <span>{formatCurrency(breakdown.routeFee)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 font-bold text-slate-900 dark:border-slate-800 dark:text-white">
              <span>Estimated Total</span>
              <span className="text-lg text-blue-600 dark:text-blue-400">
                {formatCurrency(breakdown.totalAmount)}
              </span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || Boolean(conflictingBooking) || !breakdown}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <ShieldCheck className="h-4 w-4" />
          {isSubmitting ? "Submitting Reservation..." : "Confirm Reservation"}
        </button>
      </div>
    </form>
  );
}
