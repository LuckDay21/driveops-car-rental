import { getCars } from "@/lib/actions/carActions";
import { getBrands } from "@/lib/actions/brandActions";
import { CarsManager } from "@/components/admin/CarsManager";

export const dynamic = "force-dynamic";

export default async function AdminCarsPage() {
  const [cars, brands] = await Promise.all([getCars(), getBrands()]);
  return <CarsManager cars={cars} brands={brands} />;
}
