import mongoose, { Schema, Document } from "mongoose";

export interface IHeroExco {
  name: string;
  role: string;
  imageUrl: string;
}

export interface IPlatformSettings extends Document {
  associationName: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  bankCode: string;
  duesAmount: number;
  duesCurrency: string;
  duesSession: string;
  duesInstructions: string;
  supportEmail: string;
  supportPhone: string;
  heroExcos: IHeroExco[];
  learningCardImageUrl: string;
  /** Cover photo for the About page membership showcase (replaces the seal logo). */
  aboutHeroImageUrl: string;
  /** Campus gallery on the About bento card (falls back to stock campus photos). */
  aboutCampusImageUrls: string[];
  createdAt: Date;
  updatedAt: Date;
}

/** Empty by default — hero coverflow only shows admins-uploaded executives. */
export const HERO_EXCO_DEFAULTS: IHeroExco[] = [];

/** Empty bootstrap only — never invent bank, dues, or hero content. */
export const SETTINGS_DEFAULTS = {
  associationName: "LAPS",
  bankName: "",
  accountName: "",
  accountNumber: "",
  bankCode: "",
  duesAmount: 0,
  duesCurrency: "NGN",
  duesSession: "",
  duesInstructions: "",
  supportEmail: "contactleadcityphysio@gmail.com",
  supportPhone: "",
  heroExcos: [] as IHeroExco[],
  learningCardImageUrl: "",
  aboutHeroImageUrl: "",
  aboutCampusImageUrls: [] as string[],
};

const HeroExcoSchema = new Schema(
  {
    name: { type: String, default: "" },
    role: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
  },
  { _id: false },
);

const PlatformSettingsSchema = new Schema(
  {
    associationName: { type: String, default: SETTINGS_DEFAULTS.associationName },
    bankName: { type: String, default: "" },
    accountName: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    bankCode: { type: String, default: "" },
    duesAmount: { type: Number, default: 0 },
    duesCurrency: { type: String, default: "NGN" },
    duesSession: { type: String, default: "" },
    duesInstructions: {
      type: String,
      default: SETTINGS_DEFAULTS.duesInstructions,
    },
    supportEmail: { type: String, default: "" },
    supportPhone: { type: String, default: "" },
    heroExcos: {
      type: [HeroExcoSchema],
      default: [],
    },
    learningCardImageUrl: { type: String, default: "" },
    aboutHeroImageUrl: { type: String, default: "" },
    aboutCampusImageUrls: { type: [String], default: [] },
  },
  { timestamps: true },
);

export default mongoose.model<IPlatformSettings>(
  "PlatformSettings",
  PlatformSettingsSchema,
);
