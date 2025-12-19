import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { parseDocuments } from "./parser";
import { getJiraProjects } from "./jira-client";
import { z } from "zod";
import type { GeneratedJiraIssue } from "@shared/schema";

const parseRequestSchema = z.object({
  documents: z.array(
    z.object({
      filename: z.string(),
      content: z.string(),
      fileType: z.string(),
    })
  ),
});

const issueUpdateSchema = z.object({
  summary: z.string().optional(),
  description: z.string().optional(),
  component: z.string().optional(),
  assignee: z.string().optional(),
  requirementIds: z.array(z.string()).optional(),
  acceptanceCriteria: z.string().optional(),
  storyPoints: z.number().optional(),
  status: z.string().optional(),
  complianceImpact: z.boolean().optional(),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/parse", async (req, res) => {
    try {
      const validated = parseRequestSchema.parse(req.body);
      
      if (validated.documents.length === 0) {
        return res.status(400).json({ error: "No documents provided" });
      }

      const result = await parseDocuments(validated.documents);
      
      await storage.setParseResult(result);
      
      res.json(result);
    } catch (error) {
      console.error("Parse error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request format", details: error.errors });
      }
      res.status(500).json({ 
        error: "Failed to parse documents", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  app.get("/api/issues", async (req, res) => {
    try {
      const issues = await storage.getIssues();
      res.json(issues);
    } catch (error) {
      console.error("Error fetching issues:", error);
      res.status(500).json({ error: "Failed to fetch issues" });
    }
  });

  app.get("/api/issues/:id", async (req, res) => {
    try {
      const issue = await storage.getIssue(req.params.id);
      if (!issue) {
        return res.status(404).json({ error: "Issue not found" });
      }
      res.json(issue);
    } catch (error) {
      console.error("Error fetching issue:", error);
      res.status(500).json({ error: "Failed to fetch issue" });
    }
  });

  app.patch("/api/issues/:id", async (req, res) => {
    try {
      const validated = issueUpdateSchema.parse(req.body);
      const updated = await storage.updateIssue(req.params.id, validated as Partial<GeneratedJiraIssue>);
      
      if (!updated) {
        return res.status(404).json({ error: "Issue not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating issue:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request format", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update issue" });
    }
  });

  app.get("/api/traceability", async (req, res) => {
    try {
      const requirements = await storage.getRequirements();
      const issues = await storage.getIssues();
      res.json({ requirements, issues });
    } catch (error) {
      console.error("Error fetching traceability data:", error);
      res.status(500).json({ error: "Failed to fetch traceability data" });
    }
  });

  app.get("/api/requirements", async (req, res) => {
    try {
      const requirements = await storage.getRequirements();
      res.json(requirements);
    } catch (error) {
      console.error("Error fetching requirements:", error);
      res.status(500).json({ error: "Failed to fetch requirements" });
    }
  });

  app.get("/api/export/csv", async (req, res) => {
    try {
      const issues = await storage.getIssues();
      
      const headers = [
        "Issue Type",
        "Summary",
        "Description",
        "Component/s",
        "Assignee",
        "Requirement ID(s)",
        "Story Points",
        "Compliance Impact",
        "Specification Source",
        "Status",
        "Parent",
        "Dependencies",
        "Labels",
        "Acceptance Criteria",
      ];

      const escapeCSV = (value: string) => {
        if (value.includes(",") || value.includes('"') || value.includes("\n")) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };

      const rows = issues.map((issue) => [
        issue.issueType,
        escapeCSV(issue.summary),
        escapeCSV(issue.description),
        issue.component,
        issue.assignee,
        issue.requirementIds.join(";"),
        issue.storyPoints?.toString() || "",
        issue.complianceImpact ? "Yes" : "No",
        issue.specificationSource,
        issue.status,
        issue.parentId || "",
        issue.dependencies.join(";"),
        issue.labels.join(";"),
        escapeCSV(issue.acceptanceCriteria),
      ]);

      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=jira-issues.csv");
      res.send(csv);
    } catch (error) {
      console.error("Error exporting CSV:", error);
      res.status(500).json({ error: "Failed to export CSV" });
    }
  });

  app.get("/api/export/json", async (req, res) => {
    try {
      const issues = await storage.getIssues();
      
      const payload = issues.map((issue) => ({
        fields: {
          project: { key: "PROJ" },
          issuetype: { name: issue.issueType },
          summary: issue.summary,
          description: issue.description,
          components: [{ name: issue.component }],
          customfield_requirementIds: issue.requirementIds,
          customfield_storyPoints: issue.storyPoints,
          customfield_complianceImpact: issue.complianceImpact ? "Yes" : "No",
          customfield_specSource: issue.specificationSource,
          customfield_acceptanceCriteria: issue.acceptanceCriteria,
          labels: issue.labels,
          ...(issue.parentId && { parent: { key: issue.parentId } }),
          ...(issue.dependencies.length > 0 && {
            issuelinks: issue.dependencies.map((dep) => ({
              type: { name: "Blocks" },
              inwardIssue: { key: dep },
            })),
          }),
        },
      }));

      res.setHeader("Content-Type", "application/json");
      res.setHeader("Content-Disposition", "attachment; filename=jira-issues.json");
      res.json(payload);
    } catch (error) {
      console.error("Error exporting JSON:", error);
      res.status(500).json({ error: "Failed to export JSON" });
    }
  });

  app.get("/api/jira/projects", async (req, res) => {
    try {
      const projects = await getJiraProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching Jira projects:", error);
      res.status(500).json({ error: "Failed to fetch Jira projects", message: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get("/api/documents", async (req, res) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDocument(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  return httpServer;
}
