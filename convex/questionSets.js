import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { examType: v.union(v.literal("pm"), v.literal("dev")) },
  handler: async (ctx, { examType }) => {
    const qs = await ctx.db
      .query("questionSets")
      .withIndex("by_examType", (q) => q.eq("examType", examType))
      .first();
    return qs ? JSON.parse(qs.data) : null;
  },
});

export const save = mutation({
  args: {
    examType: v.union(v.literal("pm"), v.literal("dev")),
    data: v.string(),
    updatedBy: v.string(),
  },
  handler: async (ctx, { examType, data, updatedBy }) => {
    const existing = await ctx.db
      .query("questionSets")
      .withIndex("by_examType", (q) => q.eq("examType", examType))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { data, updatedBy });
    } else {
      await ctx.db.insert("questionSets", { examType, data, updatedBy });
    }
  },
});

export const reset = mutation({
  args: { examType: v.union(v.literal("pm"), v.literal("dev")) },
  handler: async (ctx, { examType }) => {
    const existing = await ctx.db
      .query("questionSets")
      .withIndex("by_examType", (q) => q.eq("examType", examType))
      .first();
    if (existing) await ctx.db.delete(existing._id);
  },
});
