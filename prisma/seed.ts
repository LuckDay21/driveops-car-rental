import { PrismaClient } from "@prisma/client";
import { subDays, addDays, startOfDay } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Car Rental Management System database...");

  // 1. Brands
  const brandNames = ["Toyota", "Honda", "Mitsubishi", "Hyundai", "Suzuki", "BMW"];
  const brands: Record<string, { id: string; name: string }> = {};

  for (const name of brandNames) {
    const brand = await prisma.brand.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    brands[name] = brand;
  }

  // 2. Payment Types
  const paymentNames = ["Bank Transfer (BCA/Mandiri)", "QRIS", "Credit Card", "Cash on Pickup"];
  const paymentTypes: Record<string, { id: string; name: string }> = {};

  for (const name of paymentNames) {
    const pt = await prisma.paymentType.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    paymentTypes[name] = pt;
  }

  // 3. Routes
  const routeSeeds = [
    { origin: "Jakarta", destination: "Bandung", basePrice: 150000 },
    { origin: "Jakarta", destination: "Puncak / Bogor", basePrice: 100000 },
    { origin: "Jakarta", destination: "Soekarno-Hatta Airport", basePrice: 75000 },
    { origin: "Jakarta", destination: "Semarang", basePrice: 350000 },
    { origin: "Jakarta", destination: "Yogyakarta", basePrice: 450000 },
    { origin: "Jakarta", destination: "Within City (Jabodetabek)", basePrice: 0 },
  ];

  const routes = [];
  for (const r of routeSeeds) {
    const existing = await prisma.route.findFirst({
      where: { origin: r.origin, destination: r.destination },
    });
    if (existing) {
      routes.push(existing);
    } else {
      routes.push(await prisma.route.create({ data: r }));
    }
  }

  // 4. Cars
  const carSeeds = [
    {
      brand: "Toyota",
      model: "Innova Zenix Hybrid",
      year: 2024,
      category: "MPV",
      transmission: "Automatic",
      fuelType: "Hybrid",
      seats: 7,
      registrationNumber: "B 1824 KZN",
      dailyRate: 750000,
      status: "Available",
      description:
        "Spacious executive MPV with hybrid efficiency, captain seats, panoramic sunroof, and smooth suspension for family or corporate trips.",
      imageUrl:
        "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "Toyota",
      model: "Fortuner GR Sport",
      year: 2024,
      category: "SUV",
      transmission: "Automatic",
      fuelType: "Diesel",
      seats: 7,
      registrationNumber: "B 2049 RFT",
      dailyRate: 950000,
      status: "Rented",
      description:
        "Commanding 7-seater diesel SUV ready for intercity highways and mountain terrain with high ground clearance.",
      imageUrl:
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "Honda",
      model: "HR-V RS Turbo",
      year: 2024,
      category: "SUV",
      transmission: "Automatic",
      fuelType: "Petrol",
      seats: 5,
      registrationNumber: "B 1455 HRV",
      dailyRate: 600000,
      status: "Available",
      description:
        "Sleek compact SUV featuring Honda Sensing safety suite, sporty cabin, and nimble city handling.",
      imageUrl:
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "Honda",
      model: "Civic RS",
      year: 2023,
      category: "Sedan",
      transmission: "Automatic",
      fuelType: "Petrol",
      seats: 5,
      registrationNumber: "B 8821 CVC",
      dailyRate: 850000,
      status: "Available",
      description:
        "Refined turbocharged sedan combining sharp dynamics, premium leather interior, and Apple CarPlay.",
      imageUrl:
        "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "Mitsubishi",
      model: "Xpander Cross",
      year: 2023,
      category: "MPV",
      transmission: "Automatic",
      fuelType: "Petrol",
      seats: 7,
      registrationNumber: "B 1932 XPC",
      dailyRate: 500000,
      status: "Available",
      description:
        "Dependable all-rounder 7-seater with generous luggage space and comfortable ride for family getaways.",
      imageUrl:
        "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "Hyundai",
      model: "IONIQ 5 Signature",
      year: 2024,
      category: "SUV",
      transmission: "Automatic",
      fuelType: "Electric",
      seats: 5,
      registrationNumber: "B 1005 EVN",
      dailyRate: 1150000,
      status: "Available",
      description:
        "100% electric crossover with whisper-quiet cabin, ultra-fast charging, and ganjil-genap exemption in Jakarta.",
      imageUrl:
        "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "Suzuki",
      model: "Baleno Hatchback",
      year: 2023,
      category: "Hatchback",
      transmission: "Manual",
      fuelType: "Petrol",
      seats: 5,
      registrationNumber: "B 2714 BLN",
      dailyRate: 375000,
      status: "Available",
      description:
        "Fuel-efficient city hatchback with agile parking footprint and crisp manual transmission.",
      imageUrl:
        "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "BMW",
      model: "320i M Sport",
      year: 2024,
      category: "Luxury",
      transmission: "Automatic",
      fuelType: "Petrol",
      seats: 5,
      registrationNumber: "B 320 MSP",
      dailyRate: 1850000,
      status: "Available",
      description:
        "Executive luxury sedan tailored for VIP airport transfers, weddings, and high-profile business engagements.",
      imageUrl:
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80",
    },
    {
      brand: "Toyota",
      model: "Avanza Veloz Q",
      year: 2023,
      category: "MPV",
      transmission: "Automatic",
      fuelType: "Petrol",
      seats: 7,
      registrationNumber: "B 1640 VLZ",
      dailyRate: 450000,
      status: "Maintenance",
      description:
        "Practical everyday 7-seater MPV currently undergoing scheduled 20,000 km brake and AC service.",
      imageUrl:
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80",
    },
  ];

  const cars = [];
  for (const c of carSeeds) {
    const car = await prisma.car.upsert({
      where: { registrationNumber: c.registrationNumber },
      update: {
        year: c.year,
        category: c.category,
        transmission: c.transmission,
        fuelType: c.fuelType,
        description: c.description,
        imageUrl: c.imageUrl,
      },
      create: {
        brandId: brands[c.brand].id,
        model: c.model,
        year: c.year,
        category: c.category,
        transmission: c.transmission,
        fuelType: c.fuelType,
        seats: c.seats,
        registrationNumber: c.registrationNumber,
        dailyRate: c.dailyRate,
        status: c.status,
        description: c.description,
        imageUrl: c.imageUrl,
      },
    });
    cars.push(car);
  }

  // 5. Customers
  const customerSeeds = [
    {
      name: "Budi Santoso",
      phone: "0812-8841-2290",
      address: "Jl. Kemang Raya No. 45, Jakarta Selatan",
      identityNumber: "3174011504920003",
    },
    {
      name: "Nadia Putri Rahmawati",
      phone: "0813-9021-4478",
      address: "Jl. Dago Pakar Barat No. 12, Bandung",
      identityNumber: "3273025208950007",
    },
    {
      name: "Reza Mahendra",
      phone: "0811-7720-9104",
      address: "Jl. Sudirman Kav. 52, Jakarta Pusat",
      identityNumber: "3171042101890001",
    },
    {
      name: "Siti Aisyah Lestari",
      phone: "0857-4431-8820",
      address: "BSD City Cluster The Zora, Tangerang Selatan",
      identityNumber: "3674036411960004",
    },
  ];

  const customers = [];
  for (const cust of customerSeeds) {
    const customer = await prisma.customer.upsert({
      where: { identityNumber: cust.identityNumber },
      update: {},
      create: cust,
    });
    customers.push(customer);
  }

  // 6. Bookings (spread across past, active, and upcoming dates for analytics & demo)
  const today = startOfDay(new Date());
  const bookingSeeds = [
    {
      bookingCode: "DRV-2026-1042",
      customerId: customers[0].id,
      carId: cars[0].id, // Innova Zenix
      routeId: routes[0].id, // Jakarta -> Bandung
      paymentTypeId: paymentTypes["Bank Transfer (BCA/Mandiri)"].id,
      startDate: subDays(today, 28),
      endDate: subDays(today, 25),
      totalAmount: routes[0].basePrice + cars[0].dailyRate * 3,
      status: "Completed",
      notes: "Family weekend trip to Bandung.",
      createdAt: subDays(today, 30),
    },
    {
      bookingCode: "DRV-2026-1089",
      customerId: customers[2].id,
      carId: cars[7].id, // BMW 320i
      routeId: routes[2].id, // Airport
      paymentTypeId: paymentTypes["Credit Card"].id,
      startDate: subDays(today, 18),
      endDate: subDays(today, 16),
      totalAmount: routes[2].basePrice + cars[7].dailyRate * 2,
      status: "Completed",
      notes: "Executive client pickup at Terminal 3.",
      createdAt: subDays(today, 20),
    },
    {
      bookingCode: "DRV-2026-1124",
      customerId: customers[3].id,
      carId: cars[5].id, // IONIQ 5
      routeId: routes[5].id, // Within City
      paymentTypeId: paymentTypes["QRIS"].id,
      startDate: subDays(today, 10),
      endDate: subDays(today, 7),
      totalAmount: routes[5].basePrice + cars[5].dailyRate * 3,
      status: "Completed",
      notes: "Corporate roadshow around SCBD.",
      createdAt: subDays(today, 12),
    },
    {
      bookingCode: "DRV-2026-2051",
      customerId: customers[1].id,
      carId: cars[1].id, // Fortuner (Rented)
      routeId: routes[3].id, // Jakarta -> Semarang
      paymentTypeId: paymentTypes["Bank Transfer (BCA/Mandiri)"].id,
      startDate: subDays(today, 1),
      endDate: addDays(today, 3),
      totalAmount: routes[3].basePrice + cars[1].dailyRate * 4,
      status: "Active",
      notes: "Intercity site inspection, request full tank on pickup.",
      createdAt: subDays(today, 3),
    },
    {
      bookingCode: "DRV-2026-2088",
      customerId: customers[0].id,
      carId: cars[2].id, // HR-V
      routeId: routes[1].id, // Jakarta -> Puncak
      paymentTypeId: paymentTypes["QRIS"].id,
      startDate: addDays(today, 2),
      endDate: addDays(today, 4),
      totalAmount: routes[1].basePrice + cars[2].dailyRate * 2,
      status: "Pending",
      notes: "Self-drive request via customer storefront.",
      createdAt: today,
    },
    {
      bookingCode: "DRV-2026-2094",
      customerId: customers[3].id,
      carId: cars[4].id, // Xpander Cross
      routeId: routes[4].id, // Jakarta -> Yogyakarta
      paymentTypeId: paymentTypes["Cash on Pickup"].id,
      startDate: addDays(today, 5),
      endDate: addDays(today, 9),
      totalAmount: routes[4].basePrice + cars[4].dailyRate * 4,
      status: "Pending",
      notes: "Need child seat if available.",
      createdAt: today,
    },
  ];

  for (const b of bookingSeeds) {
    await prisma.booking.upsert({
      where: { bookingCode: b.bookingCode },
      update: {},
      create: b,
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
