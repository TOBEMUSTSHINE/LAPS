import type { Request, Response } from "express";
import Election from "../../models/election";
import Candidate from "../../models/candidate";
import Ballot from "../../models/ballot";
import ElectionFeed from "../../models/electionFeed";
import { logActivity } from "../../lib/activity";
import {
  evaluateElectionEligibility,
  normalizePositionConfigs,
  normalizePositions,
  normalizeRequirements,
} from "../../lib/electionEligibility";
import { routeParam } from "../../lib/userRef";
import { actor, loadUser } from "./helpers";

export const listElections = async (req: Request, res: Response) => {
  try {
    const role = (req as any).user?.role as string;
    const staff = [
      "admin",
      "superadmin",
      "election_admin",
      "electoral_commissioner",
    ].includes(role);
    const filter = staff ? {} : { status: { $in: ["open", "closed"] } };
    const elections = await Election.find(filter).sort({ createdAt: -1 }).lean();
    const userId = actor(req);
    const user = !staff ? await loadUser(userId) : null;

    res.json(
      elections.map((election) => {
        const eligibility = user
          ? evaluateElectionEligibility(election as any, user)
          : null;
        return {
          ...election,
          eligibility,
        };
      }),
    );
  } catch (error) {
    console.error("listElections error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getElection = async (req: Request, res: Response) => {
  try {
    const election = await Election.findById(routeParam(req.params.id)).lean();
    if (!election) return res.status(404).json({ message: "Election not found" });
    const candidates = await Candidate.find({ election: election._id }).lean();
    const userId = actor(req);
    const user = await loadUser(userId);
    const eligibility = user
      ? evaluateElectionEligibility(election as any, user)
      : null;
    const myCandidate = userId
      ? candidates.find((candidate) => candidate.user && String(candidate.user) === String(userId))
      : undefined;

    res.json({
      ...election,
      candidates,
      eligibility,
      myCandidate: myCandidate ?? null,
    });
  } catch (error) {
    console.error("getElection error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createElection = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const {
      title,
      description,
      startAt,
      endAt,
      status,
      allowSelfVote,
      allowRegistration,
      registerStartAt,
      registerEndAt,
      requirements,
      allowedPositions,
      positions,
    } = req.body ?? {};
    if (!title) return res.status(400).json({ message: "Title is required" });
    const positionConfigs = normalizePositionConfigs(
      positions ?? allowedPositions,
    );
    const election = await Election.create({
      title,
      description,
      startAt: startAt || undefined,
      endAt: endAt || undefined,
      status: status === "open" || status === "closed" ? status : "draft",
      allowSelfVote: allowSelfVote !== false,
      allowRegistration: allowRegistration !== false,
      registerStartAt: registerStartAt || undefined,
      registerEndAt: registerEndAt || undefined,
      requirements: normalizeRequirements(requirements),
      positions: positionConfigs,
      allowedPositions: positionConfigs.length
        ? positionConfigs.map((p) => p.name)
        : normalizePositions(allowedPositions),
      createdBy: userId,
    });
    await logActivity(String(userId), "Created election", title);
    res.status(201).json(election);
  } catch (error) {
    console.error("createElection error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateElection = async (req: Request, res: Response) => {
  try {
    const allowed = [
      "title",
      "description",
      "startAt",
      "endAt",
      "status",
      "allowSelfVote",
      "allowRegistration",
      "registerStartAt",
      "registerEndAt",
    ];
    const patch: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) patch[key] = req.body[key];
    }
    if (req.body?.requirements !== undefined) {
      patch.requirements = normalizeRequirements(req.body.requirements);
    }
    if (req.body?.positions !== undefined) {
      const positionConfigs = normalizePositionConfigs(req.body.positions);
      patch.positions = positionConfigs;
      patch.allowedPositions = positionConfigs.map((p) => p.name);
    } else if (req.body?.allowedPositions !== undefined) {
      const names = normalizePositions(req.body.allowedPositions);
      patch.allowedPositions = names;
      patch.positions = names.map((name) => ({ name, seats: 1 }));
    }
    const election = await Election.findByIdAndUpdate(routeParam(req.params.id), patch, {
      returnDocument: "after",
    });
    if (!election) return res.status(404).json({ message: "Election not found" });
    res.json(election);
  } catch (error) {
    console.error("updateElection error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteElection = async (req: Request, res: Response) => {
  try {
    const election = await Election.findByIdAndDelete(routeParam(req.params.id));
    if (!election) return res.status(404).json({ message: "Election not found" });
    await Promise.all([
      Candidate.deleteMany({ election: election._id }),
      Ballot.deleteMany({ election: election._id }),
      ElectionFeed.deleteMany({ election: election._id }),
    ]);
    res.json({ message: "Election deleted" });
  } catch (error) {
    console.error("deleteElection error:", error);
    res.status(500).json({ message: "Server error" });
  }
};