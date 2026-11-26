import mongoose, { Schema, Document } from "mongoose";

export interface ICommandNote {
  body: string;
  updatedBy?: string;
  updatedAt?: Date;
}

export interface ICommandBanner {
  message: string;
  severity: "info" | "warning" | "danger";
  expiresAt?: Date | null;
  active: boolean;
}

export interface ICommandLockdown {
  registration: boolean;
  chat: boolean;
  ai: boolean;
  voting: boolean;
}

export interface ICommandFlags {
  duesAmnesty: boolean;
  maintenanceMode: boolean;
  quietHours: boolean;
}

export interface ICommandState extends Document {
  lockdown: ICommandLockdown;
  banner: ICommandBanner;
  flags: ICommandFlags;
  notes: ICommandNote[];
  updatedAt: Date;
  createdAt: Date;
}

const DEFAULTS = {
  lockdown: {
    registration: false,
    chat: false,
    ai: false,
    voting: false,
  },
  banner: {
    message: "",
    severity: "info" as const,
    expiresAt: null as Date | null,
    active: false,
  },
  flags: {
    duesAmnesty: false,
    maintenanceMode: false,
    quietHours: false,
  },
  notes: [] as ICommandNote[],
};

const CommandStateSchema = new Schema(
  {
    lockdown: {
      registration: { type: Boolean, default: false },
      chat: { type: Boolean, default: false },
      ai: { type: Boolean, default: false },
      voting: { type: Boolean, default: false },
    },
    banner: {
      message: { type: String, default: "" },
      severity: {
        type: String,
        enum: ["info", "warning", "danger"],
        default: "info",
      },
      expiresAt: { type: Date, default: null },
      active: { type: Boolean, default: false },
    },
    flags: {
      duesAmnesty: { type: Boolean, default: false },
      maintenanceMode: { type: Boolean, default: false },
      quietHours: { type: Boolean, default: false },
    },
    notes: [
      {
        body: { type: String, required: true },
        updatedBy: { type: String },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

export const COMMAND_STATE_DEFAULTS = DEFAULTS;

const CommandState = mongoose.model<ICommandState>(
  "CommandState",
  CommandStateSchema,
);

export async function getCommandState() {
  let doc = await CommandState.findOne();
  if (!doc) {
    doc = await CommandState.create(DEFAULTS);
  }
  return doc;
}

export default CommandState;
