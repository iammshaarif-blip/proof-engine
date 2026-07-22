import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Toaster } from "react-hot-toast";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ErrorBoundary>
        <DashboardShell>{children}</DashboardShell>
      </ErrorBoundary>
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: "#1C1816",
            color: "#F7F4EF",
            fontSize: "0.8125rem",
            borderRadius: "8px",
          },
        }}
      />
    </>
  );
}
