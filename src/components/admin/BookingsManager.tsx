"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, MapPin, Plus, Search, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { clsx } from "clsx";
import {
  createAdminBooking,
  deleteBooking,
  updateBookingStatus,
} from "@/lib/actions/bookingActions";
import { BOOKING_STATUSES, BookingStatus, calculateBookingTotal } from "@/lib/domain/booking";
import { formatCurrency, formatDate, toDateInputValue } from "@/lib/format";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { BookingReceipt, ReceiptBooking } from "@/components/shared/BookingReceipt";

interface BookingsManagerProps {
  bookings: ReceiptBooking[];
  customers: { id: string; name: string; identityNumber: string }[];
  cars: {
    id: string;
    model: string;
    dailyRate: number;
    status: string;
    seats: number;
    brand: { name: string };
  }[];
  routes: { id: string; origin: string; destination: string; basePrice: number }[];
  paymentTypes: { id: string; name: string }[];
}

export function BookingsManager({
  bookings,
  customers,
  cars,
  routes,
  paymentTypes,
}: BookingsManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [receiptBooking, setReceiptBooking] = useState<ReceiptBooking | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Create form state
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const [form, setForm] = useState({
    customerId: customers[0]?.id ?? "",
    carId: cars.find((c) => c.status !== "Maintenance")?.id ?? "",
    routeId: routes[0]?.id ?? "",
    paymentTypeId: paymentTypes[0]?.id ?? "",
    startDate: toDateInputValue(today),
    endDate: toDateInputValue(tomorrow),
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const selectedCar = cars.find((c) => c.id === form.carId);
  const selectedRoute = routes.find((r) => r.id === form.routeId);

  const estimate = useMemo(() => {
    if (!selectedCar || !selectedRoute || !form.startDate || !form.endDate) return null;
    if (form.endDate < form.startDate) return null;
    return calculateBookingTotal({
      dailyRate: selectedCar.dailyRate,
      basePrice: selectedRoute.basePrice,
      startDate: form.startDate,
      endDate: form.endDate,
    });
  }, [selectedCar, selectedRoute, form.startDate, form.endDate]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: bookings.length };
    for (const st of BOOKING_STATUSES) {
      map[st] = bookings.filter((b) => b.status === st).length;
    }
    return map;
  }, [bookings]);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          b.bookingCode.toLowerCase().includes(q) ||
          b.customer.name.toLowerCase().includes(q) ||
          b.car.model.toLowerCase().includes(q) ||
          b.car.brand.name.toLowerCase().includes(q) ||
          b.route.origin.toLowerCase().includes(q) ||
          b.route.destination.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await createAdminBooking(form);
    setSubmitting(false);

    if (!res.success) {
      toast.error(res.error);
      return;
    }

    toast.success(`Booking ${res.data.bookingCode} created!`);
    setCreateOpen(false);
    router.refresh();
  };

  const handleStatusChange = async (id: string, nextStatus: BookingStatus) => {
    setBusyId(id);
    const res = await updateBookingStatus(id, nextStatus);
    setBusyId(null);

    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success(`Booking updated to ${nextStatus}`);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setBusyId(deletingId);
    const res = await deleteBooking(deletingId);
    setBusyId(null);
    setDeletingId(null);

    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success("Booking record deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Rental Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Approve reservations, track active trips, and generate printable receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Booking
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {["All", ...BOOKING_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={clsx(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                statusFilter === st
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
              )}
            >
              {st} ({counts[st] ?? 0})
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search code, customer, car..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Booking & Customer</th>
                <th className="px-5 py-3.5 font-semibold">Vehicle</th>
                <th className="px-5 py-3.5 font-semibold">Route & Dates</th>
                <th className="px-5 py-3.5 font-semibold">Amount</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    No bookings match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr
                    key={b.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                        {b.bookingCode}
                      </span>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {b.customer.name}
                      </p>
                      <p className="text-xs text-slate-500">{b.customer.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {b.car.brand.name} {b.car.model}
                      </p>
                      <p className="font-mono text-xs text-slate-500">{b.car.registrationNumber}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        {b.route.origin} → {b.route.destination}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDate(b.startDate)} – {formatDate(b.endDate)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {formatCurrency(b.totalAmount)}
                      </p>
                      <p className="text-xs text-slate-500">{b.paymentType.name}</p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {b.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === b.id}
                              onClick={() => handleStatusChange(b.id, "Active")}
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-400 dark:hover:bg-blue-500/25 cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === b.id}
                              onClick={() => handleStatusChange(b.id, "Cancelled")}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-500/25 cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          </>
                        )}
                        {b.status === "Active" && (
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleStatusChange(b.id, "Completed")}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500/25 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Complete
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptBooking(b)}
                          title="View / Print Receipt"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(b.id)}
                          title="Delete booking"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Booking Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Manual Booking"
        description="Total price and date conflict validation are automatically enforced on the server."
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Customer
              </label>
              <select
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="" disabled>
                  Select customer
                </option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.identityNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Vehicle
              </label>
              <select
                value={form.carId}
                onChange={(e) => setForm({ ...form, carId: e.target.value })}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="" disabled>
                  Select vehicle
                </option>
                {cars
                  .filter((c) => c.status !== "Maintenance")
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.brand.name} {c.model} ({formatCurrency(c.dailyRate)}/day)
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Route
              </label>
              <select
                value={form.routeId}
                onChange={(e) => setForm({ ...form, routeId: e.target.value })}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.origin} → {r.destination} (+{formatCurrency(r.basePrice)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Payment Method
              </label>
              <select
                value={form.paymentTypeId}
                onChange={(e) => setForm({ ...form, paymentTypeId: e.target.value })}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {paymentTypes.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Start Date
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({
                    ...form,
                    startDate: e.target.value,
                    endDate: e.target.value > form.endDate ? e.target.value : form.endDate,
                  })
                }
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                End Date
              </label>
              <input
                type="date"
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Pickup instructions or special requests"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          {estimate && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-sm dark:border-blue-500/20 dark:bg-blue-500/10">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">
                  Estimated Total ({estimate.days} {estimate.days === 1 ? "day" : "days"} + route
                  fee)
                </span>
                <span className="text-lg font-bold text-blue-700 dark:text-blue-400">
                  {formatCurrency(estimate.totalAmount)}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !estimate}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Creating..." : "Create Booking"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Receipt Modal */}
      <Modal
        open={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
        title="Reservation Receipt"
        size="lg"
      >
        {receiptBooking && <BookingReceipt booking={receiptBooking} />}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Booking Record"
        message="Are you sure you want to permanently remove this booking? If it is currently Active, the vehicle will automatically be returned to Available status."
        confirmLabel="Delete Booking"
        isLoading={Boolean(busyId && busyId === deletingId)}
      />
    </div>
  );
}
