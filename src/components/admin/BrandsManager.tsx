"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Database, Edit2, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createBrand, deleteBrand, updateBrand } from "@/lib/actions/brandActions";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface AdminBrand {
  id: string;
  name: string;
  _count: { cars: number };
}

export function BrandsManager({ brands }: { brands: AdminBrand[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminBrand | null>(null);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingItem, setDeletingItem] = useState<AdminBrand | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return brands;
    return brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));
  }, [brands, search]);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setModalOpen(true);
  };

  const openEdit = (b: AdminBrand) => {
    setEditing(b);
    setName(b.name);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = editing ? await updateBrand(editing.id, { name }) : await createBrand({ name });
    setSubmitting(false);

    if (!res.success) {
      toast.error(res.error);
      return;
    }

    toast.success(editing ? "Brand updated" : "Brand created");
    setModalOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    const res = await deleteBrand(deletingItem.id);
    setDeleting(false);
    setDeletingItem(null);

    if (!res.success) {
      toast.error(res.error);
      return;
    }
    toast.success("Brand deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Vehicle Brands
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage vehicle manufacturers available across your fleet.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Brand
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Manufacturer</th>
              <th className="px-5 py-3.5 font-semibold">Vehicles</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((b) => (
              <tr
                key={b.id}
                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2.5 font-semibold text-slate-900 dark:text-white">
                    <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    {b.name}
                  </div>
                </td>
                <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                  {b._count.cars} {b._count.cars === 1 ? "car" : "cars"}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/15 dark:hover:text-blue-400 cursor-pointer"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(b)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Brand" : "Add New Brand"}
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Brand Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mercedes-Benz"
              required
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Saving..." : editing ? "Save" : "Add Brand"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDelete}
        title="Delete Brand"
        message={
          deletingItem
            ? `Delete brand "${deletingItem.name}"? Brands with assigned vehicles cannot be deleted.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </div>
  );
}
