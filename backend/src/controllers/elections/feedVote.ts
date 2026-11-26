import type { Request, Response } from "express";
import Election from "../../models/election";
import Candidate from "../../models/candidate";
import Ballot from "../../models/ballot";
import ElectionFeed from "../../models/electionFeed";
import { asObjectId, routeParam } from "../../lib/userRef";
import {
  getCachedResults,
  invalidateResultsCache,
  setCachedResults,
} from "../../lib/resultsCache";
import { actor, withinWindow } from "./helpers";

export const listFeed = async (req: Request, res: Response) => {
  try {
    const posts = await ElectionFeed.find({ election: routeParam(req.params.id) }).sort({
      createdAt: -1,
    });
    res.json(posts);
  } catch (error) {
    console.error("listFeed error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const postFeed = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const electionId = asObjectId(routeParam(req.params.id));
    if (!userId || !electionId) return res.status(400).json({ message: "Invalid election" });
    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: "Election not found" });
    const body = req.body?.body;
    if (!body || typeof body !== "string") {
      return res.status(400).json({ message: "Post body is required" });
    }
    const trimmed = body.trim();
    if (!trimmed) {
      return res.status(400).json({ message: "Post body is required" });
    }
    if (trimmed.length > 2_000) {
      return res.status(400).json({ message: "Post is too long (max 2000 characters)" });
    }
    const post = await ElectionFeed.create({
      election: electionId,
      author: userId,
      body: trimmed,
    });
    res.status(201).json(post);
  } catch (error) {
    console.error("postFeed error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteFeedPost = async (req: Request, res: Response) => {
  try {
    const post = await ElectionFeed.findOneAndDelete({
      _id: routeParam(req.params.postId),
      election: routeParam(req.params.id),
    });
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json({ message: "Post removed" });
  } catch (error) {
    console.error("deleteFeedPost error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const castVote = async (req: Request, res: Response) => {
  try {
    const voterId = actor(req);
    const electionId = asObjectId(routeParam(req.params.id));
    const candidateId = asObjectId(req.body?.candidateId);
    if (!voterId || !electionId || !candidateId) {
      return res.status(400).json({ message: "Election and candidate are required" });
    }

    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: "Election not found" });
    if (election.status !== "open" || !withinWindow(election)) {
      return res.status(403).json({ message: "This election is not open for voting" });
    }

    const candidate = await Candidate.findOne({ _id: candidateId, election: electionId });
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    if (
      election.allowSelfVote === false &&
      candidate.user &&
      String(candidate.user) === String(voterId)
    ) {
      return res.status(403).json({ message: "You cannot vote for yourself in this election" });
    }

    const ballot = await Ballot.create({
      election: electionId,
      voter: voterId,
      candidate: candidate._id,
      position: candidate.position,
    });
    invalidateResultsCache(String(electionId));
    res.status(201).json(ballot);
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "You already voted for this position" });
    }
    console.error("castVote error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const electionResults = async (req: Request, res: Response) => {
  try {
    const electionId = asObjectId(routeParam(req.params.id));
    if (!electionId) return res.status(400).json({ message: "Invalid election" });

    const cacheKey = `election-results:${String(electionId)}`;
    const cached = getCachedResults<{
      election: unknown;
      results: unknown[];
      live: boolean;
      totalVotes: number;
    }>(cacheKey);
    if (cached) {
      res.setHeader("Cache-Control", "public, max-age=2, stale-while-revalidate=3");
      res.setHeader("X-Results-Cache", "HIT");
      return res.json(cached);
    }

    const election = await Election.findById(electionId).lean();
    if (!election) return res.status(404).json({ message: "Election not found" });

    const role = (req as any).user?.role as string | undefined;
    const staff = [
      "admin",
      "superadmin",
      "election_admin",
      "electoral_commissioner",
    ].includes(role || "");
    // Live/public tallies only for open or closed elections — never drafts.
    if (!staff && election.status === "draft") {
      return res.status(404).json({ message: "Election not found" });
    }

    const [candidates, tallies] = await Promise.all([
      Candidate.find({ election: electionId }).lean(),
      Ballot.aggregate([
        { $match: { election: electionId } },
        { $group: { _id: "$candidate", votes: { $sum: 1 } } },
      ]),
    ]);
    const counts = new Map(tallies.map((row) => [String(row._id), row.votes as number]));
    const results = candidates
      .map((candidate) => ({
        ...candidate,
        votes: counts.get(String(candidate._id)) ?? 0,
      }))
      .sort((a, b) => {
        const byVotes = (b.votes ?? 0) - (a.votes ?? 0);
        if (byVotes !== 0) return byVotes;
        return String(a.name).localeCompare(String(b.name));
      });

    const payload = {
      election,
      results,
      live: election.status === "open",
      totalVotes: results.reduce((sum, row) => sum + (row.votes ?? 0), 0),
    };
    // Short TTL absorbs stampedes from thousands of concurrent live viewers.
    setCachedResults(cacheKey, payload, election.status === "open" ? 2_500 : 8_000);
    res.setHeader("Cache-Control", "public, max-age=2, stale-while-revalidate=3");
    res.setHeader("X-Results-Cache", "MISS");
    res.json(payload);
  } catch (error) {
    console.error("electionResults error:", error);
    res.status(500).json({ message: "Server error" });
  }
};