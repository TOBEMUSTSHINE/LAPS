import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin, bearer } from "better-auth/plugins";
import {
  normalizeNigerianPhone,
  phoneKeyFromInput,
} from "./nigerianPhone";
import {
  ensureMongoConnected,
  findUserByPhone,
  phoneMongoClient,
  usersCollection,
} from "./phoneUser";
import { sendPasswordResetEmail } from "./mail";
import {
  canonicalizeDepartment,
  isAllowedStudentDepartment,
  LOCK_AFTER_ATTEMPTS,
  lockDurationMs,
  lockMinutesLabel,
} from "./membership";

const db = phoneMongoClient.db();

const users = () => usersCollection();

async function ensurePhoneUniqueness() {
  try {
    await ensureMongoConnected();
    const docs = await users()
      .find({ phone: { $type: "string" } })
      .sort({ createdAt: 1 })
      .toArray();

    const byKey = new Map<string, typeof docs>();
    for (const doc of docs) {
      const raw = String(doc.phone).split("#")[0] ?? "";
      const key = phoneKeyFromInput(raw);
      if (!key) continue;
      const list = byKey.get(key) ?? [];
      list.push(doc);
      byKey.set(key, list);
    }

    for (const [key, list] of byKey) {
      const [keeper, ...dupes] = list;
      if (!keeper) continue;
      await users().updateOne(
        { _id: keeper._id },
        { $set: { phone: `+${key}`, phoneKey: key } },
      );
      for (const dupe of dupes) {
        await users().updateOne(
          { _id: dupe._id },
          {
            $set: {
              phone: `+${key}#dup-${String(dupe._id).slice(-6)}`,
              phoneKey: `dup-${key}-${String(dupe._id).slice(-6)}`,
            },
          },
        );
      }
    }

    try {
      await users().dropIndex("phone_unique");
    } catch {
      /* ok */
    }
    try {
      await users().dropIndex("phoneKey_unique");
    } catch {
      /* ok */
    }

    await users().createIndex(
      { phone: 1 },
      { unique: true, sparse: true, name: "phone_unique" },
    );
    await users().createIndex(
      { phoneKey: 1 },
      { unique: true, sparse: true, name: "phoneKey_unique" },
    );
    console.log("Phone uniqueness indexes ready");
  } catch (error) {
    console.warn("phone index:", (error as Error).message);
  }
}

void ensurePhoneUniqueness();

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:5000",
  trustedOrigins: [process.env.FRONTEND_URL || "http://localhost:5173"],
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    defaultCookieAttributes: {
      // Cross-origin frontend/backend (e.g. vercel.app -> onrender.com) needs
      // SameSite=None in production so session cookies are sent on API calls.
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    resetPasswordTokenExpiresIn: 60 * 60,
    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        url,
      });
    },
  },
  plugins: [
    // Bearer tokens survive iOS Safari ITP when SPA + API are cross-origin
    // (cookies with SameSite=None are still blocked as third-party on WebKit).
    bearer(),
    admin({
      defaultRole: "student",
      adminRole: ["admin", "superadmin"],
    }),
  ],
  user: {
    additionalFields: {
      gender: {
        type: "string",
        required: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        /** Staff-only via admin APIs — students must not self-set status. */
        input: false,
      },
      phone: { type: "string", required: false },
      phoneKey: {
        type: "string",
        required: false,
        input: false,
      },
      academicLevel: { type: "string", required: false },
      department: { type: "string", required: false },
      matricNumber: { type: "string", required: false },
      matricStatus: {
        type: "string",
        required: false,
        defaultValue: "provisional",
        input: false,
      },
      isProvisional: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      duesStatus: {
        type: "string",
        required: false,
        defaultValue: "unpaid",
        input: false,
      },
      aiAccessActive: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      aiAccessExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
      aiAccessSource: {
        type: "string",
        required: false,
        input: false,
      },
      chatRestricted: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      pendingMatricNumber: { type: "string", required: false },
      previousAcademicLevel: {
        type: "string",
        required: false,
        input: false,
      },
      academicLevelChangedAt: {
        type: "date",
        required: false,
        input: false,
      },
      loginAttempts: {
        type: "number",
        required: false,
        defaultValue: 0,
        input: false,
      },
      lockUntil: {
        type: "date",
        required: false,
        input: false,
      },
      /** How many lockouts applied; resets on successful sign-in. */
      lockTier: {
        type: "number",
        required: false,
        defaultValue: 0,
        input: false,
      },
      /** Last profile photo change — enforces 30-day cooldown. */
      imageUpdatedAt: {
        type: "date",
        required: false,
        input: false,
      },
      /** ISO date YYYY-MM-DD — used for birthday greetings (month/day). */
      birthday: {
        type: "string",
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        async before(user) {
          const rawPhone =
            typeof (user as { phone?: string }).phone === "string"
              ? (user as { phone: string }).phone
              : "";
          const phone = normalizeNigerianPhone(rawPhone);
          const key = phoneKeyFromInput(rawPhone);
          if (!phone || !key) {
            throw APIError.from("BAD_REQUEST", {
              code: "INVALID_PHONE",
              message: "Enter a valid Nigerian phone number (e.g. 0803 123 4567)",
            });
          }

          const existing = await findUserByPhone(rawPhone);
          if (existing) {
            throw APIError.from("BAD_REQUEST", {
              code: "PHONE_TAKEN",
              message: "This phone number is already registered",
            });
          }

          const role = String(
            (user as { role?: string }).role || "student",
          ).toLowerCase();
          const isStudentAccount = role === "student" || role === "user";

          // Honeypot: bots fill hidden "website" fields
          const honeypot = (user as { website?: string }).website;
          if (typeof honeypot === "string" && honeypot.trim()) {
            throw APIError.from("BAD_REQUEST", {
              code: "BOT_REJECTED",
              message: "Registration rejected",
            });
          }

          let department = canonicalizeDepartment(
            (user as { department?: string }).department,
          );
          if (isStudentAccount) {
            if (!department) department = "Physiotherapy";
            if (!isAllowedStudentDepartment(department)) {
              throw APIError.from("BAD_REQUEST", {
                code: "DEPARTMENT_NOT_ALLOWED",
                message:
                  "Only Physiotherapy students can create a LAPS member account",
              });
            }
          }

          const hasImage =
            typeof (user as { image?: string }).image === "string" &&
            Boolean((user as { image?: string }).image?.trim());

          return {
            data: {
              ...user,
              phone,
              phoneKey: key,
              ...(isStudentAccount ? { department } : {}),
              // Start the 30-day photo cooldown from signup when an avatar is set.
              ...(hasImage ? { imageUpdatedAt: new Date() } : {}),
            },
          };
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Block privilege / membership self-service via Better Auth update-user.
      // Photos must go through UploadThing (cooldown + content guard).
      if (ctx.path === "/update-user" && ctx.body) {
        const body = ctx.body as Record<string, unknown>;
        const blocked = [
          "image",
          "imageUpdatedAt",
          "phone",
          "phoneKey",
          "department",
          "academicLevel",
          "matricNumber",
          "pendingMatricNumber",
          "matricStatus",
          "isProvisional",
          "duesStatus",
          "aiAccessActive",
          "aiAccessExpiresAt",
          "aiAccessSource",
          "chatRestricted",
          "status",
          "role",
          "loginAttempts",
          "lockUntil",
          "lockTier",
          "previousAcademicLevel",
          "academicLevelChangedAt",
          "website",
        ] as const;
        for (const key of blocked) {
          if (key in body) delete body[key];
        }
        if (typeof body.birthday === "string") {
          const raw = body.birthday.trim();
          if (raw && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
            throw new APIError("BAD_REQUEST", {
              message: "Pick a valid birthday month and day",
            });
          }
        }
      }

      if (ctx.path === "/sign-up/email" && ctx.body) {
        const body = ctx.body as Record<string, unknown>;

        try {
          const { isLocked, LOCK_MESSAGES } = await import("./commandLock");
          if (await isLocked("registration")) {
            throw new APIError("FORBIDDEN", {
              message: LOCK_MESSAGES.registration,
            });
          }
        } catch (error) {
          if (isAPIError(error)) throw error;
          /* command state unavailable — allow signup rather than hard-fail auth */
        }

        if (typeof body.website === "string" && body.website.trim()) {
          throw new APIError("BAD_REQUEST", { message: "Registration rejected" });
        }

        const rawPhone = typeof body.phone === "string" ? body.phone : "";
        const phone = normalizeNigerianPhone(rawPhone);
        const key = phoneKeyFromInput(rawPhone);
        if (!phone || !key) {
          throw new APIError("BAD_REQUEST", {
            message: "Enter a valid Nigerian phone number (e.g. 0803 123 4567)",
          });
        }
        const image = typeof body.image === "string" ? body.image.trim() : "";
        if (!image) {
          throw new APIError("BAD_REQUEST", {
            message: "Profile photo is required",
          });
        }

        const department = canonicalizeDepartment(
          typeof body.department === "string" ? body.department : "",
        );
        if (!isAllowedStudentDepartment(department)) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Only Physiotherapy students can create a LAPS member account",
          });
        }

        const existing = await findUserByPhone(rawPhone);
        if (existing) {
          throw new APIError("BAD_REQUEST", {
            message: "This phone number is already registered",
          });
        }

        body.phone = phone;
        body.image = image;
        body.department = department;
      }

      if (ctx.path === "/sign-in/email" && ctx.body) {
        const email =
          typeof ctx.body.email === "string"
            ? ctx.body.email.toLowerCase().trim()
            : "";
        if (!email) return;
        const user = await users().findOne({ email });
        if (!user) return;

        const role = String(user.role || "student");
        const dept = user.department as string | undefined;
        if (role === "student") {
          if (!dept || !String(dept).trim()) {
            // Legacy student accounts — backfill Physiotherapy
            await users().updateOne(
              { _id: user._id },
              { $set: { department: "Physiotherapy" } },
            );
          } else if (!isAllowedStudentDepartment(dept)) {
            throw new APIError("FORBIDDEN", {
              message:
                "This account is not eligible for LAPS student access. Physiotherapy membership only.",
            });
          }
        }

        const lockUntil = user.lockUntil ? new Date(user.lockUntil as Date) : null;
        if (lockUntil && lockUntil.getTime() > Date.now()) {
          const mins = Math.max(
            1,
            Math.ceil((lockUntil.getTime() - Date.now()) / 60000),
          );
          throw new APIError("FORBIDDEN", {
            message: `Account locked after too many failed attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.`,
          });
        }
        if (lockUntil && lockUntil.getTime() <= Date.now()) {
          // Clear attempt counter for a fresh streak; keep lockTier for escalation.
          await users().updateOne(
            { _id: user._id },
            { $set: { loginAttempts: 0 }, $unset: { lockUntil: "" } },
          );
        }
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email" && ctx.body && !isAPIError(ctx.context.returned)) {
        const returned = ctx.context.returned as
          | { user?: { id?: string; email?: string } }
          | undefined;
        const userId = returned?.user?.id;
        const email = returned?.user?.email;
        const phone =
          typeof ctx.body.phone === "string"
            ? normalizeNigerianPhone(ctx.body.phone)
            : null;
        const key = phone ? phoneKeyFromInput(phone) : null;
        const image =
          typeof ctx.body.image === "string" ? ctx.body.image.trim() : "";
        const department = canonicalizeDepartment(
          typeof ctx.body.department === "string" ? ctx.body.department : "",
        );
        const patch: Record<string, unknown> = {};
        if (phone) patch.phone = phone;
        if (key) patch.phoneKey = key;
        if (image) patch.image = image;
        if (department) patch.department = department;
        if (Object.keys(patch).length) {
          const filter = userId
            ? { $or: [{ id: userId }, { _id: userId }] }
            : email
              ? { email }
              : null;
          if (filter) {
            await users().updateOne(filter as Record<string, unknown>, {
              $set: patch,
            });
          }
        }
        return;
      }

      if (ctx.path !== "/sign-in/email" || !ctx.body) return;
      const email =
        typeof ctx.body.email === "string"
          ? ctx.body.email.toLowerCase().trim()
          : "";
      if (!email) return;

      const user = await users().findOne({ email });
      if (!user) return;

      if (!isAPIError(ctx.context.returned)) {
        await users().updateOne(
          { _id: user._id },
          {
            $set: { loginAttempts: 0, lockTier: 0 },
            $unset: { lockUntil: "" },
          },
        );
        return;
      }

      // Ignore lock errors we already threw in before-hook paths
      const attempts = Number(user.loginAttempts || 0) + 1;
      const tier = Number(user.lockTier || 0);

      if (attempts >= LOCK_AFTER_ATTEMPTS) {
        const duration = lockDurationMs(tier);
        const minutes = lockMinutesLabel(duration);
        await users().updateOne(
          { _id: user._id },
          {
            $set: {
              loginAttempts: 0,
              lockTier: tier + 1,
              lockUntil: new Date(Date.now() + duration),
            },
          },
        );
        throw new APIError("FORBIDDEN", {
          message: `Account locked for ${minutes} minutes after ${LOCK_AFTER_ATTEMPTS} failed sign-in attempts.`,
        });
      }

      await users().updateOne(
        { _id: user._id },
        { $set: { loginAttempts: attempts } },
      );
      const left = LOCK_AFTER_ATTEMPTS - attempts;
      const nextLockMins = lockMinutesLabel(lockDurationMs(tier));
      throw new APIError("UNAUTHORIZED", {
        message: `Incorrect email or password. ${left} attempt${left === 1 ? "" : "s"} left before a ${nextLockMins}-minute lock.`,
      });
    }),
  },
});
