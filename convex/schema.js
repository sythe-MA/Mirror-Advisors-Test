import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Admin credentials
  admins: defineTable({
    username: v.string(),
    password: v.string(), // hashed with btoa for simplicity; replace with bcrypt in prod
    role: v.union(v.literal("master"), v.literal("sub")),
  }).index("by_username", ["username"]),

  // Exam codes issued by admin
  examCodes: defineTable({
    code: v.string(),
    label: v.optional(v.string()),
    examType: v.union(v.literal("pm"), v.literal("dev")),
    createdBy: v.string(),
    used: v.boolean(),
    usedByName: v.optional(v.string()),
    usedAt: v.optional(v.number()),
  }).index("by_code", ["code"]),

  // Exam submissions
  submissions: defineTable({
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
    // Grading
    v1Clarity: v.optional(v.number()),
    v1Content: v.optional(v.number()),
    v1Grader: v.optional(v.string()),
    v2Clarity: v.optional(v.number()),
    v2Content: v.optional(v.number()),
    v2Grader: v.optional(v.string()),
    finalScore: v.optional(v.number()),
  }).index("by_examNo", ["examNo"]),

  // In-progress exam states (for resume)
  inProgress: defineTable({
    examNo: v.string(),
    name: v.string(),
    examType: v.union(v.literal("pm"), v.literal("dev")),
    step: v.number(),
    answers: v.string(), // JSON
    timeLeft: v.number(),
    tabSwitches: v.number(),
    awaySecs: v.number(),
    vDone: v.array(v.boolean()),
    savedAt: v.number(),
  }).index("by_examNo", ["examNo"]),

  // Custom question sets
  questionSets: defineTable({
    examType: v.union(v.literal("pm"), v.literal("dev")),
    data: v.string(), // JSON stringified question set
    updatedBy: v.string(),
  }).index("by_examType", ["examType"]),
});
