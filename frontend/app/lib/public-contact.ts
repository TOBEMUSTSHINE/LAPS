/** Public contact channels — no phone/hotline on the public site. */
export const LAPS_CONTACT_EMAIL = "contactleadcityphysio@gmail.com";
export const LAPS_INSTAGRAM_URL = "https://www.instagram.com/laps_lcu/";
export const LAPS_INSTAGRAM_HANDLE = "@laps_lcu";

export function publicContactEmail(settingsEmail?: string | null) {
  const fromSettings = String(settingsEmail ?? "").trim();
  return fromSettings || LAPS_CONTACT_EMAIL;
}
