import { getCustomers } from "@/lib/actions/customerActions";
import { CustomersManager } from "@/components/admin/CustomersManager";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await getCustomers();
  return <CustomersManager customers={customers} />;
}
