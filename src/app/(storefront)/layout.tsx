import { StorefrontNavbar } from "@/components/storefront/StorefrontNavbar";
import { StorefrontFooter } from "@/components/storefront/StorefrontFooter";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontNavbar />
      <main className="flex-1">{children}</main>
      <StorefrontFooter />
    </div>
  );
}
