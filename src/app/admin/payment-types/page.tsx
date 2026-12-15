import { getPaymentTypes } from "@/lib/actions/paymentTypeActions";
import { PaymentTypesManager } from "@/components/admin/PaymentTypesManager";

export const dynamic = "force-dynamic";

export default async function AdminPaymentTypesPage() {
  const paymentTypes = await getPaymentTypes();
  return <PaymentTypesManager paymentTypes={paymentTypes} />;
}
