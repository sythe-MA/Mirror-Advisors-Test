import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const getUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, { storageId }) => {
    return await ctx.storage.getUrl(storageId);
  },
});

export const saveVoiceIds = mutation({
  args: {
    examNo: v.string(),
    voiceNum: v.union(v.literal(1), v.literal(2)),
    storageId: v.string(),
  },
  handler: async (ctx, { examNo, voiceNum, storageId }) => {
    const submission = await ctx.db
      .query("submissions")
      .withIndex("by_examNo", (q) => q.eq("examNo", examNo))
      .first();
    if (!submission) return;
    const field = voiceNum === 1 ? "voice1StorageId" : "voice2StorageId";
    await ctx.db.patch(submission._id, { [field]: storageId });
  },
});
