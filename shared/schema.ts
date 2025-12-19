import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const workflowStatuses = ["Backlog", "Ready", "In Progress", "In Review", "Blocked", "Done"] as const;
export type WorkflowStatus = typeof workflowStatuses[number];

export const issueTypes = ["Epic", "Story", "Task", "Sub-task"] as const;
export type IssueType = typeof issueTypes[number];

export const architectureComponents = [
  "User Interaction Layer",
  "Conversational Engine",
  "Integration Layer",
  "Escalation Management",
  "Data Security & Compliance",
  "Monitoring & Analytics"
] as const;
export type ArchitectureComponent = typeof architectureComponents[number];

export const assigneeRoles = [
  "Frontend Developer",
  "Backend Developer",
  "ML Specialist",
  "Security Analyst",
  "QA Engineer"
] as const;
export type AssigneeRole = typeof assigneeRoles[number];

export interface ParsedRequirement {
  id: string;
  title: string;
  description: string;
  acceptanceCriteria: string[];
  component: ArchitectureComponent;
  priority?: string;
  complianceImpact: boolean;
  specificationSource: string;
}

export interface GeneratedJiraIssue {
  id: string;
  issueType: IssueType;
  summary: string;
  description: string;
  component: ArchitectureComponent;
  assignee: AssigneeRole;
  requirementIds: string[];
  acceptanceCriteria: string;
  specificationSource: string;
  complianceImpact: boolean;
  status: WorkflowStatus;
  storyPoints?: number;
  parentId?: string;
  dependencies: string[];
  labels: string[];
}

export interface DocumentParseResult {
  requirements: ParsedRequirement[];
  epics: GeneratedJiraIssue[];
  stories: GeneratedJiraIssue[];
  tasks: GeneratedJiraIssue[];
}

export interface UploadedDocument {
  id: string;
  filename: string;
  fileType: string;
  uploadedAt: string;
  content: string;
  parsed: boolean;
  parseResult?: DocumentParseResult;
}

export interface Project {
  id: string;
  name: string;
  documents: UploadedDocument[];
  generatedIssues: GeneratedJiraIssue[];
  createdAt: string;
}

export const documentUploadSchema = z.object({
  filename: z.string().min(1),
  content: z.string().min(1),
  fileType: z.string().min(1),
});

export type DocumentUpload = z.infer<typeof documentUploadSchema>;

export const jiraIssueUpdateSchema = z.object({
  id: z.string(),
  summary: z.string().optional(),
  description: z.string().optional(),
  component: z.enum(architectureComponents).optional(),
  assignee: z.enum(assigneeRoles).optional(),
  requirementIds: z.array(z.string()).optional(),
  acceptanceCriteria: z.string().optional(),
  storyPoints: z.number().optional(),
  status: z.enum(workflowStatuses).optional(),
  complianceImpact: z.boolean().optional(),
});

export type JiraIssueUpdate = z.infer<typeof jiraIssueUpdateSchema>;

export * from "./models/chat";
