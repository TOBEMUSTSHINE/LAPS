import "dotenv/config";
import {
  ensureMongoConnected,
  findUserByPhone,
  usersCollection,
} from "../src/lib/phoneUser";
import { normalizeNigerianPhone, phoneKeyFromInput } from "../src/lib/nigerianPhone";

await ensureMongoConnected();
const users = usersCollection();

const docs = await users
  .find({ phone: { $type: "string" } })
  .sort({ createdAt: 1 })
  .toArray();

const byKey = new Map<string, typeof docs>();

for (const doc of docs) {
  const raw = String(doc.phone).split("#")[0] ?? "";
  const key = phoneKeyFromInput(raw);
  const phone = normalizeNigerianPhone(raw);
  if (!key || !phone) continue;
  const list = byKey.get(key) ?? [];
  list.push(doc);
  byKey.set(key, list);
}

for (const [key, list] of byKey) {
  const [keeper, ...dupes] = list;
  if (!keeper) continue;
  await users.updateOne(
    { _id: keeper._id },
    { $set: { phone: `+${key}`, phoneKey: key } },
  );
  for (const dupe of dupes) {
    await users.updateOne(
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
  await users.dropIndex("phone_unique");
} catch {}
try {
  await users.dropIndex("phoneKey_unique");
} catch {}

await users.createIndex({ phone: 1 }, { unique: true, sparse: true, name: "phone_unique" });
await users.createIndex(
  { phoneKey: 1 },
  { unique: true, sparse: true, name: "phoneKey_unique" },
);

console.log("fixed", await users.find({}).project({ email: 1, phone: 1, phoneKey: 1 }).toArray());
console.log("lookup 09023177560 ->", (await findUserByPhone("09023177560"))?.email);
process.exit(0);
