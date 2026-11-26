import type { Request, Response } from "express";
import Election from "../../models/election";
import Candidate from "../../models/candidate";
import Ballot from "../../models/ballot";
import { logActivity } from "../../lib/activity";
import { evaluateElectionEligibility } from "../../lib/electionEligibility";
import { asObjectId, routeParam } from "../../lib/userRef";
import { actor, loadUser } from "./helpers";

export const registerCandidate = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const electionId = asObjectId(routeParam(req.params.id));
    if (!userId || !electionId) {
      return res.status(400).json({ message: "Invalid election" });
    }

    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: "Election not found" });

    const user = await loadUser(userId);
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const eligibility = evaluateElectionEligibility(election, user);
    if (!eligibility.canRegister) {
      return res.status(403).json({
        message: "You do not meet the requirements to register for this election",
        reasons: eligibility.reasons,
        eligibility,
      });
    }

    const position =
      typeof req.body?.position === "string" ? req.body.position.trim() : "";
    if (!position) {
      return res.status(400).json({ message: "Position is required" });
    }
    if (
      eligibility.allowedPositions.length > 0 &&
      !eligibility.allowedPositions.includes(position)
    ) {
      return res.status(400).json({
        message: `Position must be one of: ${eligibility.allowedPositions.join(", ")}`,
      });
    }

    const existing = await Candidate.findOne({ election: electionId, user: userId });
    if (existing) {
      return res.status(409).json({ message: "You are already registered for this election" });
    }

    const manifesto =
      typeof req.body?.manifesto === "string" ? req.body.manifesto.trim() : "";
    const photoUrl =
      typeof req.body?.photoUrl === "string" ? req.body.photoUrl.trim() : "";
    const reqs = election.requirements;
    if (reqs?.requireManifesto && !manifesto) {
      return res.status(400).json({ message: "A manifesto is required for this election" });
    }
    const minWords = reqs?.minManifestoWords;
    if (minWords && minWords > 0) {
      const words = manifesto.split(/\s+/).filter(Boolean).length;
      if (words < minWords) {
        return res.status(400).json({
          message: `Manifesto must be at least ${minWords} words`,
        });
      }
    }
    if (reqs?.requirePhoto && !photoUrl) {
      return res.status(400).json({ message: "A candidate photo is required" });
    }

    const maxPerPosition = reqs?.maxCandidatesPerPosition;
    if (maxPerPosition && maxPerPosition > 0) {
      const count = await Candidate.countDocuments({
        election: electionId,
        position,
      });
      if (count >= maxPerPosition) {
        return res.status(409).json({
          message: `This position already has the maximum of ${maxPerPosition} candidates`,
        });
      }
    }

    const name =
      (typeof user.name === "string" && user.name.trim()) ||
      (typeof req.body?.name === "string" && req.body.name.trim()) ||
      "";
    if (!name) {
      return res.status(400).json({ message: "Your profile name is required to register" });
    }

    const candidate = await Candidate.create({
      election: electionId,
      user: userId,
      name,
      position,
      manifesto: manifesto || undefined,
      photoUrl: photoUrl || undefined,
    });

    await logActivity(String(userId), "Registered as election candidate", election.title);
    res.status(201).json(candidate);
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "You are already registered for this election" });
    }
    console.error("registerCandidate error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const addCandidate = async (req: Request, res: Response) => {
  try {
    const electionId = asObjectId(routeParam(req.params.id));
    if (!electionId) return res.status(400).json({ message: "Invalid election" });
    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: "Election not found" });
    const { name, position, manifesto, photoUrl, userId } = req.body ?? {};
    if (!name || !position) {
      return res.status(400).json({ message: "Name and position are required" });
    }

    // Staff can add anyone, but if linking a student account, enforce eligibility.
    const linkedUserId = asObjectId(userId);
    if (linkedUserId) {
      const user = await loadUser(linkedUserId);
      if (!user) return res.status(404).json({ message: "Linked student not found" });
      const eligibility = evaluateElectionEligibility(election, user);
      if (!eligibility.eligible) {
        return res.status(403).json({
          message: "Linked student does not meet election requirements",
          reasons: eligibility.reasons,
        });
      }
      const existing = await Candidate.findOne({ election: electionId, user: linkedUserId });
      if (existing) {
        return res.status(409).json({ message: "That student is already a candidate" });
      }
    }

    const candidate = await Candidate.create({
      election: electionId,
      name,
      position,
      manifesto,
      photoUrl,
      user: linkedUserId ?? undefined,
    });
    res.status(201).json(candidate);
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "That student is already a candidate" });
    }
    console.error("addCandidate error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateCandidate = async (req: Request, res: Response) => {
  try {
    const allowed = ["name", "position", "manifesto", "photoUrl", "userId"];
    const patch: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        patch[key === "userId" ? "user" : key] =
          key === "userId" ? asObjectId(req.body[key]) : req.body[key];
      }
    }
    const candidate = await Candidate.findOneAndUpdate(
      {
        _id: routeParam(req.params.candidateId),
        election: routeParam(req.params.id),
      },
      patch,
      { returnDocument: "after" },
    );
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });
    res.json(candidate);
  } catch (error) {
    console.error("updateCandidate error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteCandidate = async (req: Request, res: Response) => {
  try {
    const candidate = await Candidate.findOneAndDelete({
      _id: routeParam(req.params.candidateId),
      election: routeParam(req.params.id),
    });
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });
    await Ballot.deleteMany({ candidate: candidate._id });
    res.json({ message: "Candidate removed" });
  } catch (error) {
    console.error("deleteCandidate error:", error);
    res.status(500).json({ message: "Server error" });
  }
};