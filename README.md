<p align="center">
  <img src="public/logo.svg" alt="DriveOps Logo" width="96" height="96" />
</p>

<h1 align="center">DriveOps — Car Rental &amp; Fleet Management</h1>

<p align="center">
  A full-stack <strong>Dual-Portal Car Rental &amp; Fleet Operations</strong> platform built with <strong>Next.js 16</strong>, <strong>TypeScript</strong>, <strong>Prisma 6</strong>, and <strong>Zod</strong>, combining a self-service customer storefront with an executive admin console, anti double-booking transactions, and a Light/Dark SaaS UI.
</p>

<p align="center">
  <a href="https://driveops-car-rental.vercel.app"><strong>Live Demo</strong></a> ·
  <a href="https://driveops-car-rental.vercel.app/fleet">Browse Fleet</a> ·
  <a href="https://driveops-car-rental.vercel.app/track">Track Booking</a> ·
  <a href="https://driveops-car-rental.vercel.app/admin">Admin Console</a>
</p>

---

## Overview

Instead of a barebones CRUD admin panel, **DriveOps** unifies both sides of a real car rental business in a single Next.js App Router codebase—separating public customer experiences from back-office fleet operations while sharing a single transactional domain layer.

Customers can search vehicles by live date availability, submit reservations with transparent route-based pricing, and print official receipts via unique booking codes (`DRV-YYYY-XXXX`), while operators monitor realized revenue, fleet utilization, and approval workflows in real time.

## Dual Portal Modules

| Route | Portal | Module | Focus |
| :--- | :--- | :--- | :--- |
| `/` | **Storefront** | Landing & Quick Search | Hero date/category availability search, live fleet metrics, and featured vehicles |
| `/fleet` | **Storefront** | Interactive Catalog | Real-time date conflict filtering, category/transmission/seat filters, and price sorting |
| `/fleet/[id]` | **Storefront** | Vehicle Detail & Self-Booking | Specs, booked schedule windows, server-validated checkout, and instant booking code |
| `/track` | **Storefront** | Reservation Tracker | Status progress stepper (`Pending → Active → Completed`) and printable PDF receipt |
| `/admin` | **Admin Console** | Operations Overview | Realized revenue KPI, fleet utilization %, 6-month revenue chart, and top vehicles |
| `/admin/bookings` | **Admin Console** | Booking Operations | Status workflow (`Approve`, `Complete`, `Cancel`), manual booking, and receipt viewer |
| `/admin/cars` | **Admin Console** | Fleet Management | Full vehicle CRUD with photo previews, specifications, daily rates, and service status |
| `/admin/*` | **Admin Console** | Master Data CRM | Searchable tables for Customers, Routes, Brands, and Payment Methods |

## Key Features

- **Anti Double-Booking & Transactional Integrity:** Every reservation executes inside `prisma.$transaction`, validating overlapping `Pending`/`Active` date windows and automatically synchronizing vehicle status (`Available` / `Rented` / `Maintenance`) across status transitions.
- **Authoritative Server-Side Pricing:** Rental durations (`dailyRate × days + routeFee`) are always recomputed and verified on the server—never trusting client-submitted totals.
- **Strict TypeScript & Zod Validation:** End-to-end typed Server Actions validated with centralized Zod v4 schemas and mapped per-field error messages.
- **Self-Service Receipt & Tracking:** Generates readable booking codes (`DRV-2026-XXXX`), auto-links returning customers by KTP/ID number, and includes a print-ready `@media print` receipt layout.
- **Modern Light/Dark SaaS UI:** Zero-FOUC Light/Dark theme persistence, responsive mobile drawers on both portals, custom confirmation modals, and `sonner` toast notifications.
- **Seamless Portal Switching:** One-click switching between the Customer Storefront and Admin Console so reviewers can explore the full lifecycle effortlessly.

---

## Requirements

- **Node.js 20+** and `npm`

---

## Installation

1. **Clone this repository:**

   ```bash
   git clone https://github.com/LuckDay21/driveops-car-rental.git
   cd driveops-car-rental
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Ensure `.env` points to your SQLite database file:

   ```env
   DATABASE_URL="file:./dev.db"
   ```

4. **Run database migrations & seed realistic demo data:**

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Start the development server:**

   ```bash
   npm run dev
   ```

---

## Usage

### Customer Storefront
- Open `http://localhost:3000` to browse featured vehicles or pick rental dates in the hero search bar.
- Visit `/fleet` to filter vehicles by date availability, category (`MPV`, `SUV`, `Sedan`, `Hatchback`, `Luxury`), transmission, and seats.
- Open any vehicle to complete a self-booking and receive a unique booking code (e.g. `DRV-2026-XXXX`).

### Tracking & Receipts
- Visit `/track` and enter a booking code or KTP/ID number (clickable demo codes are included directly below the search bar) to view live progress and click **Print / Save PDF**.

### Admin Operations Console
- Click **Admin Portal** in the top navigation bar (or visit `/admin`) to inspect KPIs, approve or complete incoming reservations, manage fleet inventory, and maintain master data.

---

## Development & Customization

Run verification checks before pushing changes:

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint + Prettier check
npm run build       # Prisma generate, migrate, seed, and Next.js build
npm run db:seed     # Re-seed demo fleet, routes, customers, and bookings
```

### Repository Structure

```text
driveops-car-rental/
├── prisma/
│   ├── schema.prisma               # Relational schema (Car, Brand, Route, Customer, Booking)
│   ├── migrations/                 # Versioned SQLite migrations
│   └── seed.ts                     # Idempotent realistic demo dataset seeder
├── public/
│   └── logo.svg                    # DriveOps brand mark
└── src/
    ├── app/
    │   ├── layout.tsx              # Root layout, FOUC-free theme script & Toaster
    │   ├── globals.css             # Tailwind v4 tokens, dark variant & print styles
    │   ├── (storefront)/           # Customer portal (/, /fleet, /fleet/[id], /track)
    │   └── admin/                  # Operations portal (/admin, /bookings, /cars, master data)
    ├── components/
    │   ├── ui/                     # ThemeProvider, ThemeToggle, Modal, ConfirmDialog, Badges
    │   ├── shared/                 # Printable BookingReceipt component
    │   ├── storefront/             # StorefrontNavbar, HeroSearchBar, FleetCatalog, BookingForm
    │   └── admin/                  # AdminShell sidebar & entity management tables/modals
    └── lib/
        ├── prisma.ts               # Typed Prisma singleton (with Vercel /tmp runtime support)
        ├── format.ts               # IDR currency & date formatting helpers
        ├── domain/booking.ts       # Pure pricing, overlap, status transition & code logic
        ├── validations/index.ts    # Centralized Zod v4 schemas & Prisma error mapper
        └── actions/                # Typed Next.js Server Actions
```

---

## License

MIT © [LuckDay21](https://github.com/LuckDay21)
