import DashboardShell from "./components/DashboardShell";
import { StoreProvider } from "./components/store";

export const metadata = {
  title: "Dashboard",
  description:
    "Manage categories, medicines, customers, suppliers, patients, sales, purchases, patient charges and bills for Shah Clinic & Medical Store.",
};

export default function DashboardLayout({ children }) {
  return (
    <StoreProvider>
      <DashboardShell>{children}</DashboardShell>
    </StoreProvider>
  );
}
