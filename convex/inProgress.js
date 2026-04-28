import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const save = mutation({
  args: {
    examNo: v.string(),
    name: v.string(),
    examType: v.union(v.literal("pm"), v.literal("dev")),
    step: v.number(),
    answers: v.string(),
    timeLeft: v.number(),
    tabSwitches: v.number(),
    awaySecs: v.number(),
    vDone: v.array(v.boolean()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("inProgress")
      .withIndex("by_examNo", (q) => q.eq("examNo", args.examNo))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, savedAt: Date.now() });
    } else {
      await ctx.db.insert("inProgress", { ...args, savedAt: Date.now() });
    }
  },
});

export const get = query({
  args: { examNo: v.string() },
  handler: async (ctx, { examNo }) => {
    return await ctx.db
      .query("inProgress")
      .withIndex("by_examNo", (q) => q.eq("examNo", examNo.toUpperCase()))
      .first();
  },
});

export const clear = mutation({
  args: { examNo: v.string() },
  handler: async (ctx, { examNo }) => {
    const existing = await ctx.db
      .query("inProgress")
      .withIndex("by_examNo", (q) => q.eq("examNo", examNo))
      .first();
    if (existing) await ctx.db.delete(existing._id);
  },
});
