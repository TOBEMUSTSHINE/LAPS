import mongoose from "mongoose";
import { createUploadthing, type FileRouter } from "uploadthing/express";
import { UploadThingError } from "uploadthing/server";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth";
import {
  assertAllowedContent,
  AUDIO_MIMES,
  DOCUMENT_MIMES,
  fetchFileHead,
  IMAGE_MIMES,
  type DetectedKind,
} from "./fileContentGuard";
import { deleteUploadThingUrl } from "./uploadthingDelete";
import { asObjectId, userCollection } from "./userRef";
import { logActivity } from "./activity";

const f = createUploadthing();

/** 30 days */
export const PROFILE_IMAGE_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

type UploadReq = {
  headers: Record<string, string | string[] | undefined> & {
    authorization?: string;
    cookie?: string;
  };
};

const authorizeUpload = async ({ req }: { req: UploadReq }) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });
    if (session?.user?.id) {
      return { uploaderId: session.user.id };
    }
  } catch (error) {
    console.error("Upload auth (better-auth) failed:", error);
  }

  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const session = await mongoose.connection.collection("session").findOne({
      token,
    });
    if (session && !(new Date(session.expiresAt as Date) < new Date())) {
      return { uploaderId: session.userId as string };
    }
    console.error("Upload rejected: Bearer session missing or expired");
  }

  console.error(
    "Upload rejected: no session cookie/Bearer for",
    typeof req.headers.cookie === "string"
      ? `cookie-len=${req.headers.cookie.length}`
      : "no-cookie",
  );
  throw new UploadThingError(
    "Sign in again to upload. Your session was not sent with the upload request.",
  );
};

async function guardUploadedFile(
  file: { ufsUrl: string; type?: string; name?: string },
  allowed: readonly DetectedKind[],
) {
  try {
    const head = await fetchFileHead(file.ufsUrl, 128);
    const check = assertAllowedContent(head, allowed, file.type);
    if (!check.ok) {
      await deleteUploadThingUrl(file.ufsUrl);
      throw new UploadThingError(check.reason);
    }
    return check.detectedMime;
  } catch (error) {
    if (error instanceof UploadThingError) throw error;
    console.error("Content guard failed:", error);
    await deleteUploadThingUrl(file.ufsUrl);
    throw new UploadThingError(
      "Could not verify file content. Upload rejected for safety.",
    );
  }
}

export const uploadRouter = {
  signupAvatarUploader: f({
    // Phone camera JPEGs often exceed 2MB — match imageUploader ceiling.
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async () => ({ purpose: "signup-avatar" as const }))
    .onUploadComplete(async ({ file }) => {
      await guardUploadedFile(file, IMAGE_MIMES);
      console.log(`✅ Signup avatar: ${file.ufsUrl}`);
      return { url: file.ufsUrl };
    }),

  /** Authenticated profile photo change — enforces 30-day cooldown. */
  profileAvatarUploader: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      const meta = await authorizeUpload({ req });
      const oid = asObjectId(meta.uploaderId);
      const user = oid
        ? await userCollection().findOne(
            { _id: oid },
            { projection: { image: 1, imageUpdatedAt: 1, name: 1 } },
          )
        : null;
      const last = user?.imageUpdatedAt
        ? new Date(user.imageUpdatedAt as Date)
        : null;
      if (last && !Number.isNaN(last.getTime())) {
        const nextAt = last.getTime() + PROFILE_IMAGE_COOLDOWN_MS;
        if (Date.now() < nextAt) {
          const when = new Date(nextAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          });
          throw new UploadThingError(
            `You can change your profile photo again on ${when}.`,
          );
        }
      }
      return {
        uploaderId: meta.uploaderId,
        previousImage:
          typeof user?.image === "string" ? (user.image as string) : "",
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await guardUploadedFile(file, IMAGE_MIMES);
      const oid = asObjectId(metadata.uploaderId);
      if (!oid) {
        await deleteUploadThingUrl(file.ufsUrl);
        throw new UploadThingError("Invalid user");
      }
      const now = new Date();
      await userCollection().updateOne(
        { _id: oid },
        { $set: { image: file.ufsUrl, imageUpdatedAt: now } },
      );
      if (
        metadata.previousImage &&
        metadata.previousImage !== file.ufsUrl
      ) {
        await deleteUploadThingUrl(metadata.previousImage);
      }
      await logActivity(
        metadata.uploaderId,
        "Updated profile photo",
        "Changed profile picture.",
      );
      console.log(`✅ Profile avatar updated for ${metadata.uploaderId}`);
      return {
        url: file.ufsUrl,
        imageUpdatedAt: now.toISOString(),
      };
    }),

  imageUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(authorizeUpload)
    .onUploadComplete(async ({ metadata, file }) => {
      await guardUploadedFile(file, IMAGE_MIMES);
      console.log(`✅ Uploaded by user ID: ${metadata.uploaderId}`);
      return { url: file.ufsUrl };
    }),

  pdfUploader: f({
    pdf: { maxFileSize: "64MB", maxFileCount: 1 },
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
      maxFileSize: "64MB",
      maxFileCount: 1,
    },
    "application/msword": { maxFileSize: "64MB", maxFileCount: 1 },
    text: { maxFileSize: "16MB", maxFileCount: 1 },
  })
    .middleware(authorizeUpload)
    .onUploadComplete(async ({ metadata, file }) => {
      const mime = await guardUploadedFile(file, DOCUMENT_MIMES);
      console.log(
        `✅ Document uploaded by user ID: ${metadata.uploaderId} (${mime})`,
      );
      return { url: file.ufsUrl, mimeType: mime };
    }),

  receiptUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(authorizeUpload)
    .onUploadComplete(async ({ metadata, file }) => {
      await guardUploadedFile(file, IMAGE_MIMES);
      console.log(`✅ Receipt uploaded by user ID: ${metadata.uploaderId}`);
      return { url: file.ufsUrl };
    }),

  chatAudioUploader: f({
    audio: { maxFileSize: "8MB", maxFileCount: 1 },
  })
    .middleware(authorizeUpload)
    .onUploadComplete(async ({ metadata, file }) => {
      await guardUploadedFile(file, AUDIO_MIMES);
      console.log(`✅ Voice note uploaded by user ID: ${metadata.uploaderId}`);
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
