import { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import Loader from "@/components/global/Loader";
import { useSessionGate } from "@/lib/use-session-gate";
import { canAccessStudentApp } from "@/lib/roles";
import { StudentTopBar } from "@/components/student/StudentChrome";
import StudentTabBar from "@/components/student/StudentTabBar";
import CommandBanner from "@/components/student/CommandBanner";
import NotificationRealtime from "@/components/notifications/NotificationRealtime";
import {
  DashboardPaletteProvider,
  useDashboardPalette,
} from "@/components/provider/dashboard-palette";

function StudentShell({
  user,
}: {
  user: {
    id: string;
    name: string;
    email?: string | null;
    image?: string | null;
    academicLevel?: string | null;
    matricNumber?: string | null;
    duesStatus?: string;
    role?: string | null;
  };
}) {
  const { style } = useDashboardPalette();

  return (
    <div className="student-shell min-h-svh" style={style}>
      <NotificationRealtime userId={user.id} />
      <StudentTopBar
        id={user.id}
        name={user.name}
        email={user.email}
        image={user.image}
        academicLevel={user.academicLevel}
        matricNumber={user.matricNumber}
        duesStatus={user.duesStatus || "unpaid"}
        role={user.role || "student"}
      />
      <CommandBanner />
      <main className="px-3 py-4 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] sm:px-4 md:px-5 md:pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))]">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>
      <StudentTabBar />
    </div>
  );
}

export default function StudentLayout() {
  const { session, isPending } = useSessionGate();
  const location = useLocation();

  if (isPending && !session) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#f3f4f6] dark:bg-background">
        <Loader />
      </div>
    );
  }
  if (!session) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  const role = (session.user as { role?: string }).role;
  if (!canAccessStudentApp(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  const user = session.user as typeof session.user & {
    duesStatus?: string;
    image?: string | null;
    academicLevel?: string | null;
    matricNumber?: string | null;
    role?: string | null;
  };

  return (
    <DashboardPaletteProvider userId={user.id}>
      <StudentShell
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          academicLevel: user.academicLevel,
          matricNumber: user.matricNumber,
          duesStatus: user.duesStatus || "unpaid",
          role: user.role || "student",
        }}
      />
    </DashboardPaletteProvider>
  );
}
