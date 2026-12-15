"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Plus, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { createCar, deleteCar, updateCar } from "@/lib/actions/carActions";
import {
  CAR_CATEGORIES,
  CAR_STATUSES,
  CarCategory,
  CarStatus,
  FUEL_TYPES,
  FuelType,
  TRANSMISSIONS,
  Transmission,
} from "@/lib/domain/booking";
import { formatCurrency } from "@/lib/format";
import { CarImage } from "@/components/ui/CarImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { FieldErrors } from "@/lib/validations";

interface AdminCar {
  id: string;
  brandId: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  registrationNumber: string;
  dailyRate: number;
  status: string;
  description: string | null;
  imageUrl: string | null;
  brand: { id: string; name: string };
  _count: { bookings: number };
}

interface CarsManagerProps {
  cars: AdminCar[];
  brands: { id: string; name: string }[];
}

const EMPTY_FORM = (defaultBrandId: string) => ({
  brandId: defaultBrandId,
  model: "",
  year: new Date().getFullYear(),
  category: "MPV" as CarCategory,
  transmission: "Automatic" as Transmission,
  fuelType: "Petrol" as FuelType,
  seats: 5,
  registrationNumber: "",
  dailyRate: 500000,
  status: "Available" as CarStatus,
  description: "",
  imageUrl: "",
});

export function CarsManager({ cars, brands }: CarsManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCar | null>(null);
  const [form, setForm] = useState(() => EMPTY_FORM(brands[0]?.id ?? ""));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const [deletingCar, setDeletingCar] = useState<AdminCar | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return cars.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (categoryFilter !== "All" && c.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          c.model.toLowerCase().includes(q) ||
          c.brand.name.toLowerCase().includes(q) ||
          c.registrationNumber.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [cars, search, statusFilter, categoryFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM(brands[0]?.id ?? ""));
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (car: AdminCar) => {
    setEditing(car);
    setForm({
      brandId: car.brandId,
      model: car.model,
      year: car.year,
      category: car.category as CarCategory,
      transmission: car.transmission as Transmission,
      fuelType: car.fuelType as FuelType,
      seats: car.seats,
      registrationNumber: car.registrationNumber,
      dailyRate: car.dailyRate,
      status: car.status as CarStatus,
      description: car.description ?? "",
      imageUrl: car.imageUrl ?? "",
    });
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});

    const res = editing ? await updateCar(editing.id, form) : await createCar(form);
    setSubmitting(false);

    if (!res.success) {
      setFieldErrors(res.fieldErrors ?? {});
      toast.error(res.error);
      return;
    }

    toast.success(editing ? "Vehicle updated successfully" : "Vehicle added to fleet");
    setModalOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deletingCar) return;
    setDeleting(true);
    const res = await deleteCar(deletingCar.id);
    setDeleting(false);
    setDeletingCar(null);

    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success("Vehicle removed from fleet");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Fleet Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage vehicle inventory, specifications, photos, daily rates, and maintenance state.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          disabled={brands.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand, model, license plate..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-800 dark:bg-slate-950"
          >
            <option value="All">All Categories</option>
            {CAR_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-800 dark:bg-slate-950"
          >
            <option value="All">All Statuses</option>
            {CAR_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Vehicle</th>
                <th className="px-5 py-3.5 font-semibold">Specs</th>
                <th className="px-5 py-3.5 font-semibold">Daily Rate</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Bookings</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    No vehicles found.
                  </td>
                </tr>
              ) : (
                filtered.map((car) => (
                  <tr
                    key={car.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-18 shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                          <CarImage
                            src={car.imageUrl}
                            alt={`${car.brand.name} ${car.model}`}
                            className="h-full w-full"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {car.brand.name} {car.model}{" "}
                            <span className="font-normal text-slate-500">({car.year})</span>
                          </p>
                          <p className="font-mono text-xs text-slate-500">
                            {car.registrationNumber}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {car.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Users className="h-3 w-3" /> {car.seats}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {car.transmission}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400">{car.fuelType}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                      {formatCurrency(car.dailyRate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={car.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {car._count.bookings}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(car)}
                          title="Edit vehicle"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-blue-500/15 dark:hover:text-blue-400 cursor-pointer"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCar(car)}
                          title="Delete vehicle"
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

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.brand.name} ${editing.model}` : "Add New Vehicle"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Brand
              </label>
              <select
                value={form.brandId}
                onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Model
              </label>
              <input
                type="text"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="e.g. Innova Zenix"
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              {fieldErrors.model && (
                <p className="mt-1 text-xs text-rose-500">{fieldErrors.model[0]}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Year
              </label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                min={1995}
                max={2027}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as CarCategory })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {CAR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Transmission
              </label>
              <select
                value={form.transmission}
                onChange={(e) => setForm({ ...form, transmission: e.target.value as Transmission })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {TRANSMISSIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Fuel Type
              </label>
              <select
                value={form.fuelType}
                onChange={(e) => setForm({ ...form, fuelType: e.target.value as FuelType })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Seats
              </label>
              <input
                type="number"
                value={form.seats}
                onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
                min={2}
                max={24}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                License Plate
              </label>
              <input
                type="text"
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                placeholder="B 1234 ABC"
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm uppercase dark:border-slate-700 dark:bg-slate-950"
              />
              {fieldErrors.registrationNumber && (
                <p className="mt-1 text-xs text-rose-500">{fieldErrors.registrationNumber[0]}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Daily Rate (IDR)
              </label>
              <input
                type="number"
                value={form.dailyRate}
                onChange={(e) => setForm({ ...form, dailyRate: Number(e.target.value) })}
                min={1}
                step={25000}
                required
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as CarStatus })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {CAR_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Photo URL (Optional)
              </label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              {fieldErrors.imageUrl && (
                <p className="mt-1 text-xs text-rose-500">{fieldErrors.imageUrl[0]}</p>
              )}
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Description (Shown on Storefront)
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Highlight comfort, features, or ideal trip types..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          {form.imageUrl && (
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="h-16 w-24 overflow-hidden rounded-lg">
                <CarImage src={form.imageUrl} alt="Preview" className="h-full w-full" />
              </div>
              <p className="text-xs text-slate-500">Live vehicle photo preview</p>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Saving..." : editing ? "Save Changes" : "Add Vehicle"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingCar)}
        onClose={() => setDeletingCar(null)}
        onConfirm={handleDelete}
        title="Delete Vehicle"
        message={
          deletingCar
            ? `Remove ${deletingCar.brand.name} ${deletingCar.model} (${deletingCar.registrationNumber}) from your fleet? Vehicles with existing booking history cannot be deleted.`
            : ""
        }
        confirmLabel="Delete Vehicle"
        isLoading={deleting}
      />
    </div>
  );
}
