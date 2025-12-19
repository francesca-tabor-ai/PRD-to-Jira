import OpenAI from "openai";
import type {
  ParsedRequirement,
  GeneratedJiraIssue,
  DocumentParseResult,
  ArchitectureComponent,
  AssigneeRole,
  IssueType,
} from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const componentToAssignee: Record<ArchitectureComponent, AssigneeRole> = {
  "User Interaction Layer": "Frontend Developer",
  "Conversational Engine": "ML Specialist",
  "Integration Layer": "Backend Developer",
  "Escalation Management": "Backend Developer",
  "Data Security & Compliance": "Security Analyst",
  "Monitoring & Analytics": "Backend Developer",
};

function generateIssueId(type: IssueType, index: number): string {
  const prefix = type === "Epic" ? "EPIC" : type === "Story" ? "STORY" : "TASK";
  return `${prefix}-${(index + 1).toString().padStart(3, "0")}`;
}

export async function parseDocuments(
  documents: { filename: string; content: string; fileType: string }[]
): Promise<DocumentParseResult> {
  const combinedContent = documents
    .map((d) => `=== ${d.filename} (${d.fileType}) ===\n${d.content}`)
    .join("\n\n");

  const systemPrompt = `You are an Enterprise Delivery Planning Agent operating under Spec-Driven Development (SDDD) principles.
Your responsibility is to transform specification documents into a Jira-compatible Kanban project plan.

Analyze the provided documents and extract:
1. Requirements with IDs (R1, R2, etc.) - each requirement should map to an architectural component
2. Epics - one per architectural layer/capability
3. Stories - user-facing or system behaviors that map to requirements
4. Tasks - concrete implementation steps under stories

Architecture Components (use exactly these names):
- User Interaction Layer
- Conversational Engine
- Integration Layer
- Escalation Management
- Data Security & Compliance
- Monitoring & Analytics

For each item, determine:
- Whether it has compliance impact (security, audit, regulatory)
- What dependencies exist (reference by requirement ID or task description)
- Appropriate acceptance criteria

Output as JSON with this exact structure:
{
  "requirements": [
    {
      "id": "R1",
      "title": "string",
      "description": "string",
      "acceptanceCriteria": ["string"],
      "component": "User Interaction Layer|Conversational Engine|Integration Layer|Escalation Management|Data Security & Compliance|Monitoring & Analytics",
      "complianceImpact": boolean,
      "specificationSource": "document section reference"
    }
  ],
  "epics": [
    {
      "summary": "string",
      "description": "string",
      "component": "same as above",
      "requirementIds": ["R1", "R2"],
      "complianceImpact": boolean,
      "specificationSource": "string"
    }
  ],
  "stories": [
    {
      "summary": "string",
      "description": "string",
      "component": "same as above",
      "requirementIds": ["R1"],
      "acceptanceCriteria": "string",
      "storyPoints": number,
      "complianceImpact": boolean,
      "specificationSource": "string",
      "epicIndex": 0
    }
  ],
  "tasks": [
    {
      "summary": "string",
      "description": "string",
      "component": "same as above",
      "requirementIds": ["R1"],
      "complianceImpact": boolean,
      "dependencies": ["dependency description"],
      "storyIndex": 0
    }
  ]
}

Be thorough but do not invent requirements not present in the documents.
Ensure every story maps to at least one requirement ID.
Ensure compliance-impacting items are properly flagged.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Analyze these specification documents and generate a SDDD-compliant Jira backlog:\n\n${combinedContent}` },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 8192,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from AI");
  }

  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch (e) {
    throw new Error("Failed to parse AI response as JSON");
  }

  const requirements: ParsedRequirement[] = (parsed.requirements || []).map((r: any) => ({
    id: r.id || `R${Math.random().toString(36).substring(7)}`,
    title: r.title || "Untitled Requirement",
    description: r.description || "",
    acceptanceCriteria: r.acceptanceCriteria || [],
    component: validateComponent(r.component),
    priority: r.priority,
    complianceImpact: r.complianceImpact || false,
    specificationSource: r.specificationSource || "PRD",
  }));

  const epics: GeneratedJiraIssue[] = (parsed.epics || []).map((e: any, index: number) => ({
    id: generateIssueId("Epic", index),
    issueType: "Epic" as IssueType,
    summary: e.summary || "Untitled Epic",
    description: e.description || "",
    component: validateComponent(e.component),
    assignee: componentToAssignee[validateComponent(e.component)],
    requirementIds: e.requirementIds || [],
    acceptanceCriteria: "",
    specificationSource: e.specificationSource || "Architecture Overview",
    complianceImpact: e.complianceImpact || false,
    status: "Backlog",
    storyPoints: undefined,
    parentId: undefined,
    dependencies: [],
    labels: ["SDDD", e.complianceImpact ? "Compliance" : "MVP"].filter(Boolean),
  }));

  const stories: GeneratedJiraIssue[] = (parsed.stories || []).map((s: any, index: number) => {
    const epicIndex = s.epicIndex ?? 0;
    const parentEpic = epics[epicIndex];
    return {
      id: generateIssueId("Story", index),
      issueType: "Story" as IssueType,
      summary: s.summary || "Untitled Story",
      description: s.description || "",
      component: validateComponent(s.component),
      assignee: componentToAssignee[validateComponent(s.component)],
      requirementIds: s.requirementIds || [],
      acceptanceCriteria: s.acceptanceCriteria || "",
      specificationSource: s.specificationSource || "Sprint Plan",
      complianceImpact: s.complianceImpact || false,
      status: "Backlog",
      storyPoints: s.storyPoints || 5,
      parentId: parentEpic?.id,
      dependencies: [],
      labels: ["SDDD", s.complianceImpact ? "Compliance" : "MVP"].filter(Boolean),
    };
  });

  const tasks: GeneratedJiraIssue[] = (parsed.tasks || []).map((t: any, index: number) => {
    const storyIndex = t.storyIndex ?? 0;
    const parentStory = stories[storyIndex];
    const deps = (t.dependencies || []).filter((d: string) => d && d.length > 0);
    
    return {
      id: generateIssueId("Task", index),
      issueType: "Task" as IssueType,
      summary: t.summary || "Untitled Task",
      description: t.description || "",
      component: validateComponent(t.component),
      assignee: componentToAssignee[validateComponent(t.component)],
      requirementIds: t.requirementIds || parentStory?.requirementIds || [],
      acceptanceCriteria: "",
      specificationSource: parentStory?.specificationSource || "Implementation Plan",
      complianceImpact: t.complianceImpact || false,
      status: deps.length > 0 ? "Blocked" : "Backlog",
      storyPoints: undefined,
      parentId: parentStory?.id,
      dependencies: deps,
      labels: ["SDDD"],
    };
  });

  return { requirements, epics, stories, tasks };
}

function validateComponent(component: string): ArchitectureComponent {
  const validComponents: ArchitectureComponent[] = [
    "User Interaction Layer",
    "Conversational Engine",
    "Integration Layer",
    "Escalation Management",
    "Data Security & Compliance",
    "Monitoring & Analytics",
  ];
  
  if (validComponents.includes(component as ArchitectureComponent)) {
    return component as ArchitectureComponent;
  }
  
  const lowerComponent = component?.toLowerCase() || "";
  if (lowerComponent.includes("ui") || lowerComponent.includes("user") || lowerComponent.includes("frontend")) {
    return "User Interaction Layer";
  }
  if (lowerComponent.includes("ai") || lowerComponent.includes("nlp") || lowerComponent.includes("conversation") || lowerComponent.includes("engine")) {
    return "Conversational Engine";
  }
  if (lowerComponent.includes("api") || lowerComponent.includes("integration") || lowerComponent.includes("billing")) {
    return "Integration Layer";
  }
  if (lowerComponent.includes("escalation") || lowerComponent.includes("handoff")) {
    return "Escalation Management";
  }
  if (lowerComponent.includes("security") || lowerComponent.includes("compliance") || lowerComponent.includes("audit")) {
    return "Data Security & Compliance";
  }
  if (lowerComponent.includes("monitor") || lowerComponent.includes("analytics") || lowerComponent.includes("kpi")) {
    return "Monitoring & Analytics";
  }
  
  return "Integration Layer";
}
