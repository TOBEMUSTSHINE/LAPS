type SendMailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

/**
 * Sends transactional mail when RESEND_API_KEY (or SMTP via RESEND) is set.
 * Always logs the payload in development so reset links stay usable locally.
 */
export async function sendMail(input: SendMailInput) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.MAIL_FROM?.trim() ||
    "LAPS <onboarding@resend.dev>";

  if (process.env.NODE_ENV !== "production" || !key) {
    console.info("[laps:mail]", {
      to: input.to,
      subject: input.subject,
      text: input.text,
    });
  }

  if (!key) return { ok: true as const, delivered: false as const };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[laps:mail] Resend failed", res.status, detail);
    throw new Error("Could not send email");
  }

  return { ok: true as const, delivered: true as const };
}

export async function sendPasswordResetEmail(opts: {
  email: string;
  name?: string | null;
  url: string;
}) {
  const greet = opts.name?.trim() || "there";
  const subject = "Reset your LAPS password";
  const text = `Hi ${greet},\n\nReset your LAPS password using this link (expires in 1 hour):\n${opts.url}\n\nIf you did not ask for this, you can ignore this email.\n\n— LAPS`;
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0f172a">
      <p style="font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:#64748b;margin:0 0 12px">LAPS</p>
      <h1 style="font-size:22px;margin:0 0 12px;color:#012360">Reset your password</h1>
      <p style="margin:0 0 20px;line-height:1.55;color:#334155">Hi ${greet}, use the button below to choose a new password. This link expires in one hour.</p>
      <p style="margin:0 0 28px">
        <a href="${opts.url}" style="display:inline-block;background:#012360;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">
          Choose new password
        </a>
      </p>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#64748b">If the button does not work, paste this link into your browser:<br/>${opts.url}</p>
    </div>
  `;

  return sendMail({
    to: opts.email,
    subject,
    html,
    text,
  });
}
