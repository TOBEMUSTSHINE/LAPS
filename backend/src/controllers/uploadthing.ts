import type { Request, Response } from "express";
import { deleteUploadThingUrl, utapi } from "../lib/uploadthingDelete";

export { utapi };

export const deleteFile = async (req: Request, res: Response) => {
  try {
    const { fileUrl } = req.body;
    if (!fileUrl) {
      return res.status(400).json({ message: "File URL is required" });
    }
    const result = await deleteUploadThingUrl(fileUrl);
    if (!result.deleted) {
      return res.status(400).json({
        message:
          result.reason === "invalid_url"
            ? "Invalid file URL"
            : "Failed to delete file from UploadThing",
      });
    }
    res.json({ message: "File deleted successfully", fileKey: result.fileKey });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
