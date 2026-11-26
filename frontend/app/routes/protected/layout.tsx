import { Suspense, useEffect } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";
import type { Role } from "@/types";
import Loader from "@/components/global/Loader";
import { toast } from "sonner";
import { getRouteConfig, navConfig } from "@/components/navigation/nav-config";
import { useSessionGate } from "@/lib/use-session-gate";
import DashTopBar from "@/components/dashboard/DashTopBar";
import AdminTabBar from "@/components/dashboard/AdminTabBar";
import NotificationRealtime from "@/components/notifications/NotificationRealtime";

const Layout = () => {
  const { session, isPending } = useSessionGate();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const userRole = (session?.user as { role?: Role } | undefined)?.role as
    | Role
    | undefined;

  useEffect(() => {
    // Skip while auth is resolving or after logout (session cleared) —
    // defaulting a missing session to "student" falsely tripped this toast.
    if (isPending || !session || !userRole) return;

    const allNavItems = [
      ...navConfig.navMain,
      ...navConfig.navAdmin,
      ...navConfig.navSecondary,
    ];
    const currentRouteConfig = getRouteConfig(pathname, allNavItems);

    if (currentRouteConfig) {
      const hasAccess = currentRouteConfig.allowedRoles.includes(userRole);

      if (!hasAccess) {
        toast.error("Unauthorized Access");
        navigate(userRole === "student" ? "/app" : "/dashboard", {
          replace: true,
        });
      }
    }
  }, [pathname, userRole, session, isPending, navigate]);

  // Only block the first auth resolve — never flash the logo on tab changes.
  if (isPending && !session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const sessionRole = (session.user as { role?: string }).role;
  if (
    (sessionRole === "student" || sessionRole === "user") &&
    pathname === "/dashboard"
  ) {
    return <Navigate to="/app" replace />;
  }

  const role = (session.user as { role?: string }).role;

  return (
    <div className="min-h-svh bg-[#f3f4f6] dark:bg-background">
      <NotificationRealtime userId={session.user.id} />
      <DashTopBar
        user={{
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          image: session.user.image,
          role,
        }}
      />
      <main className="min-w-0 px-3 py-4 pb-28 sm:px-4 md:px-5 lg:pb-6">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>
      <AdminTabBar role={role} />
    </div>
  );
};

export default Layout;
