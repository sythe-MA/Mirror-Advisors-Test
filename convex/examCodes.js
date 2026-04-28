import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("examCodes").collect();
  },
});

export const create = mutation({
  args: {
    code: v.string(),
    label: v.optional(v.string()),
    examType: v.union(v.literal("pm"), v.literal("dev")),
    createdBy: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("examCodes")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();
    if (existing) throw new Error("Code already exists");
    await ctx.db.insert("examCodes", {
      code: args.code.toUpperCase(),
      label: args.label || "",
      examType: args.examType,
      createdBy: args.createdBy,
      used: false,
    });
    return true;
  },
});

export const remove = mutation({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const entry = await ctx.db
      .query("examCodes")
      .withIndex("by_code", (q) => q.eq("code", code))
      .first();
    if (!entry) return;
    await ctx.db.delete(entry._id);
    // Also delete linked submission if any
    const submission = await ctx.db
      .query("submissions")
      .withIndex("by_examNo", (q) => q.eq("examNo", code))
      .first();
    if (submission) await ctx.db.delete(submission._id);
    // Delete in-progress if any
    const ip = await ctx.db
      .query("inProgress")
      .withIndex("by_examNo", (q) => q.eq("examNo", code))
      .first();
    if (ip) await ctx.db.delete(ip._id);
  },
});

export const verify = query({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    return await ctx.db
      .query("examCodes")
      .withIndex("by_code", (q) => q.eq("code", code.toUpperCase()))
      .first();
  },
});

export const markUsed = mutation({
  args: { code: v.string(), name: v.string() },
  handler: async (ctx, { code, name }) => {
    const entry = await ctx.db
      .query("examCodes")
      .withIndex("by_code", (q) => q.eq("code", code.toUpperCase()))
      .first();
    if (!entry) throw new Error("Code not found");
    if (entry.used) throw new Error("Code already used");
    await ctx.db.patch(entry._id, { used: true, usedByName: name, usedAt: Date.now() });
    return entry.examType;
  },
});
