import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Seed default master admin on first run
export const seedAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("admins").collect();
    if (existing.length === 0) {
      await ctx.db.insert("admins", {
        username: "MAAdmin1",
        password: "MA20262027",
        role: "master",
      });
    }
  },
});

export const login = query({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }) => {
    const admin = await ctx.db
      .query("admins")
      .withIndex("by_username", (q) => q.eq("username", username))
      .first();
    if (!admin || admin.password !== password) return null;
    return { username: admin.username, role: admin.role, id: admin._id };
  },
});

export const changePassword = mutation({
  args: {
    currentUsername: v.string(),
    newUsername: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, { currentUsername, newUsername, newPassword }) => {
    const admin = await ctx.db
      .query("admins")
      .withIndex("by_username", (q) => q.eq("username", currentUsername))
      .first();
    if (!admin || admin.role !== "master") throw new Error("Unauthorized");
    await ctx.db.patch(admin._id, { username: newUsername, password: newPassword });
    return true;
  },
});

export const createSubAdmin = mutation({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }) => {
    const existing = await ctx.db
      .query("admins")
      .withIndex("by_username", (q) => q.eq("username", username))
      .first();
    if (existing) throw new Error("Username already exists");
    await ctx.db.insert("admins", { username, password, role: "sub" });
    return true;
  },
});

export const deleteSubAdmin = mutation({
  args: { username: v.string() },
  handler: async (ctx, { username }) => {
    const admin = await ctx.db
      .query("admins")
      .withIndex("by_username", (q) => q.eq("username", username))
      .first();
    if (!admin || admin.role === "master") throw new Error("Cannot delete master");
    await ctx.db.delete(admin._id);
    return true;
  },
});

export const listSubAdmins = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("admins").collect().then((all) =>
      all.filter((a) => a.role === "sub").map((a) => ({ username: a.username, role: a.role }))
    );
  },
});
