import { getBrands } from "@/lib/actions/brandActions";
import { BrandsManager } from "@/components/admin/BrandsManager";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const brands = await getBrands();
  return <BrandsManager brands={brands} />;
}
