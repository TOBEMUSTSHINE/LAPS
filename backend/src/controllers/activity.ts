import type { Request, Response } from "express";
import ActivityLog from "../models/activityLog";
import { logActivity } from "../lib/activity";
import mongoose from "mongoose";

// Controller to add an activity log
export const addActivityLog = async (req: Request, res: Response) => {
  try {
    const actorId = String((req as { user?: { id?: string } }).user?.id || "");
    if (!actorId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const action =
      typeof req.body?.action === "string" ? req.body.action.slice(0, 120) : "";
    const details =
      typeof req.body?.details === "string" ? req.body.details.slice(0, 500) : "";
    if (!action) {
      return res.status(400).json({ message: "Action is required" });
    }
    // Never trust client-supplied userId — attribute to the authenticated admin.
    await logActivity(actorId, action, details);
    res.status(201).json({ message: "Activity logged successfully" });
  } catch (error) {
    console.error("Error adding activity log:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Controller to fetch activity logs for a user
export const getActivityLogs = async (req: Request, res: Response) => {
  try {
    // parse pagination parameters
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;

    // fetch activity logs
    const logs = await ActivityLog.find()
      .sort({ createdAt: -1 }) // sort by most recent
      .skip(skip)
      .limit(limit)
      .lean();

    // get total count for pagination
    const totalLogs = await ActivityLog.countDocuments();

    // get user details for each log
    const collection = mongoose.connection.collection("user");
    const users = await collection
      .find(
        {},
        {
          projection: {
            password: 0,
            phoneKey: 0,
            loginAttempts: 0,
            lockUntil: 0,
            lockTier: 0,
          },
        },
      )
      .toArray();
    const userMap = new Map<string, (typeof users)[number]>();
    users.forEach((user) => {
      userMap.set(user._id.toString(), user);
    });

    const logsWithUserDetails = logs.map((log) => {
      const user = userMap.get(log.user.toString());
      return {
        ...log,
        user: user
          ? {
              _id: user._id,
              id: user.id,
              name: user.name,
              email: user.email,
              image: user.image,
              role: user.role,
            }
          : null,
      };
    });

    // total pages for pagination
    const totalPages = Math.ceil(totalLogs / limit);

    // return logs with pagination info
    res.json({
      res: logsWithUserDetails,
      pagination: {
        currentPage: page,
        totalPages,
        totalData: totalLogs,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
