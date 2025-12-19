import { useQuery } from "@tanstack/react-query";
import { ExportPreview } from "@/components/export-preview";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import type { GeneratedJiraIssue } from "@shared/schema";

export default function ExportPage() {
  const { toast } = useToast();

  const { data: issues = [], isLoading } = useQuery<GeneratedJiraIssue[]>({
    queryKey: ["/api/issues"],
  });

  const generateCSV = (issues: GeneratedJiraIssue[]): string => {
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

    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  };

  const generateJSON = (issues: GeneratedJiraIssue[]): string => {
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
    return JSON.stringify(payload, null, 2);
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const csv = generateCSV(issues);
    const timestamp = new Date().toISOString().split("T")[0];
    downloadFile(csv, `jira-issues-${timestamp}.csv`, "text/csv");
    toast({
      title: "CSV exported",
      description: `Exported ${issues.length} issues to jira-issues-${timestamp}.csv`,
    });
  };

  const handleExportJSON = () => {
    const json = generateJSON(issues);
    const timestamp = new Date().toISOString().split("T")[0];
    downloadFile(json, `jira-issues-${timestamp}.json`, "application/json");
    toast({
      title: "JSON exported",
      description: `Exported ${issues.length} issues to jira-issues-${timestamp}.json`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl py-8 px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Export to Jira</h1>
        <p className="text-muted-foreground mt-1">
          Download Jira-compatible CSV or JSON for automated import
        </p>
      </div>

      <ExportPreview issues={issues} onExportCSV={handleExportCSV} onExportJSON={handleExportJSON} />
    </div>
  );
}
