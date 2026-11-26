import mongoose from "mongoose";

export const asObjectId = (id: string | undefined | null) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
  return new mongoose.Types.ObjectId(id);
};

export const routeParam = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export const userCollection = () => mongoose.connection.collection("user");

export const sessionCollection = () =>
  mongoose.connection.collection("session");

export const idVariants = (id: string) => {
  const oid = asObjectId(id);
  return oid ? [id, oid] : [id];
};
