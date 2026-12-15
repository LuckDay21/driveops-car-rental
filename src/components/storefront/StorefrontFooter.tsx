import Link from "next/link";
import { Car, LayoutDashboard } from "lucide-react";

export function StorefrontFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800/80 dark:bg-slate-950 no-print">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Car className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span className="font-semibold text-slate-900 dark:text-white">DriveOps</span>
          <span>· Car Rental & Fleet Operations Platform</span>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500 dark:text-slate-400">
          <Link
            href="/fleet"
            className="hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Fleet Catalog
          </Link>
          <Link
            href="/track"
            className="hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Track Reservation
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Admin Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
