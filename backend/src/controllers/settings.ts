import type { Request, Response } from "express";
import PlatformSettings, {
  HERO_EXCO_DEFAULTS,
  SETTINGS_DEFAULTS,
  type IHeroExco,
} from "../models/platformSettings";
import { logActivity } from "../lib/activity";

const PUBLIC_FIELDS = [
  "associationName",
  "bankName",
  "accountName",
  "accountNumber",
  "bankCode",
  "duesAmount",
  "duesCurrency",
  "duesSession",
  "duesInstructions",
  "supportEmail",
  "supportPhone",
  "heroExcos",
  "learningCardImageUrl",
  "aboutHeroImageUrl",
  "aboutCampusImageUrls",
] as const;

const normalizeCampusImages = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item ?? "").trim())
    .filter(Boolean)
    .slice(0, 4);
};

/** Former stock placeholder photos — never treat as live hero media. */
const STOCK_HERO_IMAGE = /^\/hero\/member-[abc]\.jpg$/i;

const isStockHeroImage = (url: string) => STOCK_HERO_IMAGE.test(url.trim());

const normalizeHeroExcos = (value: unknown): IHeroExco[] => {
  if (!Array.isArray(value)) return [];
  const cleaned = value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const name = String(row.name ?? "").trim();
      const role = String(row.role ?? "").trim();
      const imageUrl = String(row.imageUrl ?? "").trim();
      if (!name && !role && !imageUrl) return null;
      if (imageUrl && isStockHeroImage(imageUrl)) return null;
      return { name, role, imageUrl };
    })
    .filter(Boolean) as IHeroExco[];
  return cleaned.slice(0, 7);
};

const pickPublic = (doc: object) => {
  const record = doc as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of PUBLIC_FIELDS) {
    if (key === "heroExcos") {
      out.heroExcos = normalizeHeroExcos(record.heroExcos ?? HERO_EXCO_DEFAULTS);
      continue;
    }
    out[key] = record[key] ?? SETTINGS_DEFAULTS[key as keyof typeof SETTINGS_DEFAULTS];
  }
  return out;
};

export const getPublicSettings = async (_req: Request, res: Response) => {
  try {
    const settings = await PlatformSettings.findOneAndUpdate(
      {},
      { $setOnInsert: SETTINGS_DEFAULTS },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    ).lean();

    const rawHero = settings?.heroExcos;
    const cleanedHero = normalizeHeroExcos(rawHero);
    const hadStock =
      Array.isArray(rawHero) &&
      rawHero.some((e) => isStockHeroImage(String(e?.imageUrl ?? "")));
    if (hadStock) {
      await PlatformSettings.updateOne({}, { $set: { heroExcos: cleanedHero } });
    }

    res.json(
      pickPublic({
        ...(settings ?? SETTINGS_DEFAULTS),
        heroExcos: cleanedHero,
      }),
    );
  } catch (error) {
    console.error("getPublicSettings error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const patch: Record<string, unknown> = {};
    for (const key of PUBLIC_FIELDS) {
      if (req.body?.[key] !== undefined) patch[key] = req.body[key];
    }
    if (patch.duesAmount !== undefined) {
      const amount = Number(patch.duesAmount);
      if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({ message: "duesAmount must be a positive number" });
      }
      patch.duesAmount = amount;
    }
    if (patch.heroExcos !== undefined) {
      patch.heroExcos = normalizeHeroExcos(patch.heroExcos);
    }
    if (patch.learningCardImageUrl !== undefined) {
      patch.learningCardImageUrl = String(
        patch.learningCardImageUrl ?? "",
      ).trim();
    }
    if (patch.aboutHeroImageUrl !== undefined) {
      patch.aboutHeroImageUrl = String(patch.aboutHeroImageUrl ?? "").trim();
    }
    if (patch.aboutCampusImageUrls !== undefined) {
      patch.aboutCampusImageUrls = normalizeCampusImages(
        patch.aboutCampusImageUrls,
      );
    }

    // $set and $setOnInsert cannot share paths (Mongo conflict on heroExcos, etc.)
    const setOnInsert: Record<string, unknown> = { ...SETTINGS_DEFAULTS };
    for (const key of Object.keys(patch)) {
      delete setOnInsert[key];
    }

    const update: Record<string, unknown> = { $set: patch };
    if (Object.keys(setOnInsert).length > 0) {
      update.$setOnInsert = setOnInsert;
    }

    const settings = await PlatformSettings.findOneAndUpdate({}, update, {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    }).lean();

    await logActivity(
      (req as any).user.id,
      "Updated platform settings",
      patch.heroExcos
        ? "Hero executives updated"
        : "Bank and dues settings updated",
    );
    res.json(pickPublic(settings ?? SETTINGS_DEFAULTS));
  } catch (error) {
    console.error("updateSettings error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
