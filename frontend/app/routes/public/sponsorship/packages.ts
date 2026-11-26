import {
  Award,
  HeartHandshake,
  Mic2,
  Shirt,
  type LucideIcon,
} from "lucide-react";

export type SponsorPackage = {
  id: string;
  title: string;
  blurb: string;
  perks: string[];
  icon: LucideIcon;
  accent: "gold" | "navy" | "sky" | "mint";
};

export const SPONSOR_PACKAGES: SponsorPackage[] = [
  {
    id: "Congress partner",
    title: "Congress partner",
    blurb:
      "Stage presence, programme credits, and brand moments across the annual LAPS congress.",
    perks: ["Keynote naming", "Booth / banner", "Delegate mentions"],
    icon: Mic2,
    accent: "navy",
  },
  {
    id: "Sports kit",
    title: "Sports kit",
    blurb:
      "Outfit physiotherapy students for sports day, outreach clinics, and campus competitions.",
    perks: ["Kit branding", "Team photos", "Match-day shoutouts"],
    icon: Shirt,
    accent: "mint",
  },
  {
    id: "Academic award",
    title: "Academic award",
    blurb:
      "Fund excellence prizes that celebrate clinical skill, research, and peer leadership.",
    perks: ["Named trophy", "Ceremony credit", "Alumni spotlight"],
    icon: Award,
    accent: "gold",
  },
  {
    id: "General support",
    title: "General support",
    blurb:
      "Flexible backing for welfare, learning resources, and whatever the session needs most.",
    perks: ["Custom brief", "Executive briefings", "Impact report"],
    icon: HeartHandshake,
    accent: "sky",
  },
];

export const IMPACT_STATS = [
  {
    label: "Congress reach",
    value: "500+",
    copy: "Students, clinicians, and guests engaged through LAPS programmes each session.",
    brand: "LAPS Congress",
  },
  {
    label: "Self-funded lift",
    value: "84%",
    copy: "Of signature events run with partner support layered onto member dues.",
    brand: "Partner impact",
    active: true,
  },
  {
    label: "Awards & welfare",
    value: "12",
    copy: "Academic prizes and welfare interventions delivered with sponsor backing last cycle.",
    brand: "Student outcomes",
  },
] as const;

export const TRUST_MARKS = [
  "Campus clinics",
  "Alumni chapters",
  "Physio brands",
  "Sport outfits",
  "Health NGOs",
  "Research labs",
  "Hospital partners",
  "Foundation grants",
] as const;

export const PARTNER_QUOTES = [
  {
    quote:
      "Sponsoring the congress put our clinic in front of the next generation of physiotherapists — the briefing was crisp and the students were exceptional.",
    name: "Dr. A. Okonkwo",
    role: "Clinic director · Ibadan",
  },
  {
    quote:
      "The sports kit partnership felt personal. We saw our logo on the field and got a proper impact note after the season.",
    name: "Chioma E.",
    role: "Alumni sponsor · Class of ’18",
  },
  {
    quote:
      "Funding an academic award was the cleanest way for our brand to celebrate clinical excellence without noise.",
    name: "MedEquip West",
    role: "Equipment partner",
  },
] as const;

