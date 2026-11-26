export function ChatThreadStyles() {
  return (
    <style>{`
        /* Sit between student top bar and floating tabs — composer always visible */
        .chat-shell-fixed {
          /* Extra air under the student navbar so the chat isn't jammed against it */
          top: 5.35rem;
          /* Clear gap above floating tabs so Photo/PDF/Voice stay visible above them */
          bottom: 5.9rem;
        }
        .chat-shell {
          animation: chat-shell-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .chat-bubble {
          animation: chat-bubble-in 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .chat-lightbox {
          animation: chat-lightbox-in 220ms ease-out both;
        }
        .chat-lightbox-image {
          animation: chat-image-pop 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        /* Dense WhatsApp-style doodle wallpaper (seamless 240px tile) */
        .chat-wallpaper {
          background-color: #e5ddd5;
          background-image: url("/whatsapp-doodle-light.svg");
          background-size: 180px 180px;
          background-repeat: repeat;
        }
        .dark .chat-wallpaper {
          background-color: #0b141a;
          background-image: url("/whatsapp-doodle-dark.svg");
          background-size: 180px 180px;
        }
        @keyframes chat-shell-in {
          from { opacity: 0; transform: translateY(12px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes chat-bubble-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes chat-lightbox-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes chat-image-pop {
          from { opacity: 0; transform: scale(0.94); }
          to { opacity: 1; transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .chat-shell,
          .chat-bubble,
          .chat-lightbox,
          .chat-lightbox-image {
            animation: none !important;
          }
        }
      `}</style>
  );
}