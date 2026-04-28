import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const submit = mutation({
  args: {
    name: v.string(),
    examNo: v.string(),
    examType: v.union(v.literal("pm"), v.literal("dev")),
    writtenPct: v.number(),
    level: v.string(),
    grammar: v.number(),
    reading: v.number(),
    vocabulary: v.number(),
    errorDetection: v.number(),
    correctAnswers: v.number(),
    totalQuestions: v.number(),
    timeUsed: v.string(),
    tabSwitches: v.number(),
    awaySecs: v.number(),
    risk: v.string(),
    voice1Done: v.boolean(),
    voice2Done: v.boolean(),
    voice1StorageId: v.optional(v.string()),
    voice2StorageId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check not already submitted
    const existing = await ctx.db
      .query("submissions")
      .withIndex("by_examNo", (q) => q.eq("examNo", args.examNo))
      .first();
    if (existing) throw new Error("Already submitted");
    await ctx.db.insert("submissions", { ...args });
    // Clear in-progress
    const ip = await ctx.db
      .query("inProgress")
      .withIndex("by_examNo", (q) => q.eq("examNo", args.examNo))
      .first();
    if (ip) await ctx.db.delete(ip._id);
    return true;
  },
});

export const getByExamNo = query({
  args: { examNo: v.string() },
  handler: async (ctx, { examNo }) => {
    return await ctx.db
      .query("submissions")
      .withIndex("by_examNo", (q) => q.eq("examNo", examNo.toUpperCase()))
      .first();
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("submissions").order("desc").collect();
  },
});

export const grade = mutation({
  args: {
    examNo: v.string(),
    voiceNum: v.union(v.literal(1), v.literal(2)),
    clarity: v.number(),
    content: v.number(),
    grader: v.string(),
  },
  handler: async (ctx, { examNo, voiceNum, clarity, content, grader }) => {
    const submission = await ctx.db
      .query("submissions")
      .withIndex("by_examNo", (q) => q.eq("examNo", examNo))
      .first();
    if (!submission) throw new Error("Submission not found");
    const update = voiceNum === 1
      ? { v1Clarity: clarity, v1Content: content, v1Grader: grader }
      : { v2Clarity: clarity, v2Content: content, v2Grader: grader };
    await ctx.db.patch(submission._id, update);
    // Recalculate final score if both graded
    const updated = { ...submission, ...update };
    if (updated.v1Clarity != null && updated.v2Clarity != null) {
      const v1Score = ((updated.v1Clarity + updated.v1Content) / 20) * 10;
      const v2Score = ((updated.v2Clarity + updated.v2Content) / 20) * 10;
      const voiceScore = (v1Score + v2Score) / 2;
      const finalScore = Math.round(updated.writtenPct * 0.8 + voiceScore);
      await ctx.db.patch(submission._id, { finalScore });
    }
    return true;
  },
});

export const deleteSubmission = mutation({
  args: { examNo: v.string() },
  handler: async (ctx, { examNo }) => {
    const submission = await ctx.db
      .query("submissions")
      .withIndex("by_examNo", (q) => q.eq("examNo", examNo))
      .first();
    if (submission) await ctx.db.delete(submission._id);
    // Delete code too
    const code = await ctx.db
      .query("examCodes")
      .withIndex("by_code", (q) => q.eq("code", examNo))
      .first();
    if (code) await ctx.db.delete(code._id);
    // Delete in-progress
    const ip = await ctx.db
      .query("inProgress")
      .withIndex("by_examNo", (q) => q.eq("examNo", examNo))
      .first();
    if (ip) await ctx.db.delete(ip._id);
    return true;
  },
});
