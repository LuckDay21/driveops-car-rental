import { getRoutes } from "@/lib/actions/routeActions";
import { RoutesManager } from "@/components/admin/RoutesManager";

export const dynamic = "force-dynamic";

export default async function AdminRoutesPage() {
  const routes = await getRoutes();
  return <RoutesManager routes={routes} />;
}
