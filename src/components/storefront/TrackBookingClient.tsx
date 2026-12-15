"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Search, XCircle, Car } from "lucide-react";
import { clsx } from "clsx";
import { BookingReceipt, ReceiptBooking } from "@/components/shared/BookingReceipt";

interface TrackBookingClientProps {
  initialCode: string;
  booking: ReceiptBooking | null;
  sampleCodes: { bookingCode: string; status: string }[];
}

const STEPS = [
  { key: "Pending", label: "Reservation Submitted", desc: "Awaiting operations review" },
  { key: "Active", label: "Approved & On Trip", desc: "Vehicle handed over to renter" },
  { key: "Completed", label: "Trip Completed", desc: "Vehicle returned & settled" },
];

export function TrackBookingClient({ initialCode, booking, sampleCodes }: TrackBookingClientProps) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    router.push(`/track?code=${encodeURIComponent(trimmed)}`);
  };

  const activeStepIdx =
    booking?.status === "Completed"
      ? 2
      : booking?.status === "Active"
        ? 1
        : booking?.status === "Pending"
          ? 0
          : -1;

  return (
    <div className="space-y-8">
      {/* Search Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 no-print">
        <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Booking Code (e.g. DRV-2026-2051) or KTP number"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 font-mono text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
          >
            Track Reservation
          </button>
        </form>

        {sampleCodes.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Try demo codes:</span>
            {sampleCodes.map((s) => (
              <button
                key={s.bookingCode}
                type="button"
                onClick={() => {
                  setCode(s.bookingCode);
                  router.push(`/track?code=${encodeURIComponent(s.bookingCode)}`);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono font-medium text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 cursor-pointer"
              >
                {s.bookingCode} ({s.status})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lookup Result */}
      {initialCode && !booking && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
          <XCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            Reservation Not Found
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            No booking matched <span className="font-mono font-semibold">{initialCode}</span>.
            Double-check your booking code or KTP number.
          </p>
        </div>
      )}

      {booking && (
        <div className="space-y-6">
          {/* Status Stepper */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 no-print">
            {booking.status === "Cancelled" ? (
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                <XCircle className="h-6 w-6 shrink-0" />
                <div>
                  <p className="font-bold">Reservation Cancelled</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    This reservation has been cancelled and the vehicle dates have been released.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {STEPS.map((step, idx) => {
                  const done = idx <= activeStepIdx;
                  return (
                    <div
                      key={step.key}
                      className={clsx(
                        "flex items-start gap-3 rounded-xl border p-4",
                        done
                          ? "border-blue-200 bg-blue-50/70 dark:border-blue-500/30 dark:bg-blue-500/10"
                          : "border-slate-200 bg-slate-50/50 opacity-60 dark:border-slate-800 dark:bg-slate-950/40",
                      )}
                    >
                      <div
                        className={clsx(
                          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                          done
                            ? "bg-blue-600 text-white"
                            : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
                        )}
                      >
                        {idx === 0 ? (
                          <Clock className="h-3.5 w-3.5" />
                        ) : idx === 1 ? (
                          <Car className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {step.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <BookingReceipt booking={booking} />
        </div>
      )}
    </div>
  );
}
