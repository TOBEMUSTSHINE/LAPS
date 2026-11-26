import { useEffect } from "react";
import BrandLogo from "@/components/global/BrandLogo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type LoginSuccessModalProps = {
  open: boolean;
  name?: string | null;
  onContinue: () => void;
};

export default function LoginSuccessModal({
  open,
  name,
  onContinue,
}: LoginSuccessModalProps) {
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => onContinue(), 3000);
    return () => window.clearTimeout(id);
  }, [open, onContinue]);

  const greet = name?.trim() ? name.trim().split(/\s+/)[0] : null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        showCloseButton={false}
        onPointerDownOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => event.preventDefault()}
        className="overflow-visible rounded-[28px] border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-sm"
      >
        <div className="login-welcome-bounce overflow-hidden rounded-[28px] bg-linear-to-br from-[#012360] via-[#0a3a7a] to-[#012360] px-8 py-10 text-white shadow-[0_28px_80px_-28px_rgba(1,35,96,0.75)]">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-[#E8A317]/25 blur-2xl"
          />
          <div className="relative flex flex-col items-center text-center">
            <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-white/95 shadow-lg ring-4 ring-[#E8A317]/45">
              <BrandLogo seal className="size-12" priority />
            </div>
            <DialogHeader className="items-center space-y-2 text-center">
              <DialogTitle className="text-2xl font-bold tracking-tight text-white">
                {greet ? `Welcome back, ${greet}` : "Welcome to LAPS"}
              </DialogTitle>
              <DialogDescription className="text-sm text-white/75">
                Signing you into your portal…
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
