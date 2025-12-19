import { randomUUID } from "crypto";
import type {
  User,
  InsertUser,
  UploadedDocument,
  GeneratedJiraIssue,
  ParsedRequirement,
  DocumentParseResult,
  ArchitectureComponent,
  AssigneeRole,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getDocuments(): Promise<UploadedDocument[]>;
  addDocument(doc: Omit<UploadedDocument, "id" | "uploadedAt">): Promise<UploadedDocument>;
  updateDocument(id: string, update: Partial<UploadedDocument>): Promise<UploadedDocument | undefined>;
  deleteDocument(id: string): Promise<boolean>;
  
  getIssues(): Promise<GeneratedJiraIssue[]>;
  getIssue(id: string): Promise<GeneratedJiraIssue | undefined>;
  setIssues(issues: GeneratedJiraIssue[]): Promise<void>;
  updateIssue(id: string, update: Partial<GeneratedJiraIssue>): Promise<GeneratedJiraIssue | undefined>;
  
  getRequirements(): Promise<ParsedRequirement[]>;
  setRequirements(requirements: ParsedRequirement[]): Promise<void>;
  
  getParseResult(): Promise<DocumentParseResult | null>;
  setParseResult(result: DocumentParseResult): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private documents: Map<string, UploadedDocument>;
  private issues: Map<string, GeneratedJiraIssue>;
  private requirements: ParsedRequirement[];
  private parseResult: DocumentParseResult | null;

  constructor() {
    this.users = new Map();
    this.documents = new Map();
    this.issues = new Map();
    this.requirements = [];
    this.parseResult = null;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getDocuments(): Promise<UploadedDocument[]> {
    return Array.from(this.documents.values());
  }

  async addDocument(doc: Omit<UploadedDocument, "id" | "uploadedAt">): Promise<UploadedDocument> {
    const id = randomUUID();
    const document: UploadedDocument = {
      ...doc,
      id,
      uploadedAt: new Date().toISOString(),
    };
    this.documents.set(id, document);
    return document;
  }

  async updateDocument(id: string, update: Partial<UploadedDocument>): Promise<UploadedDocument | undefined> {
    const doc = this.documents.get(id);
    if (!doc) return undefined;
    const updated = { ...doc, ...update };
    this.documents.set(id, updated);
    return updated;
  }

  async deleteDocument(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }

  async getIssues(): Promise<GeneratedJiraIssue[]> {
    return Array.from(this.issues.values());
  }

  async getIssue(id: string): Promise<GeneratedJiraIssue | undefined> {
    return this.issues.get(id);
  }

  async setIssues(issues: GeneratedJiraIssue[]): Promise<void> {
    this.issues.clear();
    issues.forEach((issue) => this.issues.set(issue.id, issue));
  }

  async updateIssue(id: string, update: Partial<GeneratedJiraIssue>): Promise<GeneratedJiraIssue | undefined> {
    const issue = this.issues.get(id);
    if (!issue) return undefined;
    const updated = { ...issue, ...update };
    this.issues.set(id, updated);
    return updated;
  }

  async getRequirements(): Promise<ParsedRequirement[]> {
    return this.requirements;
  }

  async setRequirements(requirements: ParsedRequirement[]): Promise<void> {
    this.requirements = requirements;
  }

  async getParseResult(): Promise<DocumentParseResult | null> {
    return this.parseResult;
  }

  async setParseResult(result: DocumentParseResult): Promise<void> {
    this.parseResult = result;
    this.requirements = result.requirements;
    this.issues.clear();
    [...result.epics, ...result.stories, ...result.tasks].forEach((issue) => {
      this.issues.set(issue.id, issue);
    });
  }
}

export const storage = new MemStorage();
