import { MongoClient } from "mongodb";
import {
  escapeRegex,
  normalizeNigerianPhone,
  phoneKeyFromInput,
  phoneLookupVariants,
} from "./nigerianPhone";

const client = new MongoClient(process.env.MONGO_URI || "", {
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
});
const db = client.db();

export const usersCollection = () => db.collection("user");

export async function ensureMongoConnected() {
  // Idempotent — MongoClient.connect() is safe to call repeatedly.
  await client.connect();
}

/** Find any user already holding this Nigerian number (any stored format). */
export async function findUserByPhone(raw: string) {
  await ensureMongoConnected();
  const phone = normalizeNigerianPhone(raw);
  const key = phoneKeyFromInput(raw);
  if (!phone || !key) return null;

  const variants = phoneLookupVariants(raw);
  return usersCollection().findOne({
    $or: [
      { phoneKey: key },
      { phone: { $in: variants } },
      { phone: { $regex: `^${escapeRegex(phone)}(#|$)` } },
      { phone: { $regex: `^${escapeRegex(`0${phone.slice(4)}`)}(#|$)` } },
    ],
  });
}

export { client as phoneMongoClient };
