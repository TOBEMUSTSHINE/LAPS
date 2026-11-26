import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MessageImageLightbox({
  preview,
  onClose,
}: {
  preview: { src: string; alt: string };
  onClose: () => void;
}) {
  return (
    <div
      className="chat-lightbox absolute inset-0 z-20 flex flex-col bg-black/92"
      role="dialog"
      aria-modal="true"
      aria-label={preview.alt}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-3 py-2.5">
        <p className="truncate text-sm font-medium text-white/90">{preview.alt}</p>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-9 rounded-full text-white hover:bg-white/10"
          onClick={onClose}
          aria-label="Close image"
        >
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center p-3">
        <img
          src={preview.src}
          alt={preview.alt}
          className="chat-lightbox-image max-h-full max-w-full rounded-2xl object-contain"
          onClick={(event) => event.stopPropagation()}
        />
      </div>
    </div>
  );
}