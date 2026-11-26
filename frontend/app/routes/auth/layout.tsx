import { Outlet } from "react-router";

/** Minimal shell for sign-in / register — no public nav or footer. */
export default function AuthLayout() {
  return (
    <div
      className="auth-shell relative flex min-h-svh items-start justify-center overflow-x-hidden pb-10 sm:items-center sm:py-8"
      style={{
        fontFamily:
          '"Manrope Variable", "Manrope", ui-sans-serif, system-ui, sans-serif',
        background: "#F3F5F9",
      }}
    >
      <div className="relative z-1">
        <Outlet />
      </div>
    </div>
  );
}
