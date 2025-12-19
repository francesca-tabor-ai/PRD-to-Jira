import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, FileJson, FileSpreadsheet, Copy, Check, AlertCircle } from "lucide-react";
import { useState } from "react";
import type { GeneratedJiraIssue } from "@shared/schema";

interface ExportPreviewProps {
  issues: GeneratedJiraIssue[];
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export function ExportPreview({ issues, onExportCSV, onExportJSON }: ExportPreviewProps) {
  const [copied, setCopied] = useState(false);

  const epics = useMemo(() => issues.filter((i) => i.issueType === "Epic"), [issues]);
  const stories = useMemo(() => issues.filter((i) => i.issueType === "Story"), [issues]);
  const tasks = useMemo(() => issues.filter((i) => i.issueType === "Task" || i.issueType === "Sub-task"), [issues]);

  const csvPreview = useMemo(() => {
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
    ];

    const rows = issues.slice(0, 10).map((issue) => [
      issue.issueType,
      `"${issue.summary.replace(/"/g, '""')}"`,
      `"${issue.description.slice(0, 50).replace(/"/g, '""')}..."`,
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
    ]);

    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  }, [issues]);

  const jsonPreview = useMemo(() => {
    const sample = issues.slice(0, 3).map((issue) => ({
      fields: {
        issuetype: { name: issue.issueType },
        summary: issue.summary,
        description: issue.description,
        components: [{ name: issue.component }],
        customfield_requirementIds: issue.requirementIds,
        customfield_storyPoints: issue.storyPoints,
        customfield_complianceImpact: issue.complianceImpact ? "Yes" : "No",
        customfield_specSource: issue.specificationSource,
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
    return JSON.stringify(sample, null, 2);
  }, [issues]);

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (issues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">No Issues to Export</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Parse documents first to generate Jira issues
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-purple-100 dark:bg-purple-900/30">
              <Badge className="bg-purple-500 text-white">E</Badge>
            </div>
            <div>
              <p className="text-2xl font-semibold">{epics.length}</p>
              <p className="text-sm text-muted-foreground">Epics</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-green-100 dark:bg-green-900/30">
              <Badge className="bg-green-500 text-white">S</Badge>
            </div>
            <div>
              <p className="text-2xl font-semibold">{stories.length}</p>
              <p className="text-sm text-muted-foreground">Stories</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/30">
              <Badge className="bg-blue-500 text-white">T</Badge>
            </div>
            <div>
              <p className="text-2xl font-semibold">{tasks.length}</p>
              <p className="text-sm text-muted-foreground">Tasks</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={onExportCSV} className="gap-2" data-testid="button-export-csv">
          <FileSpreadsheet className="h-4 w-4" />
          Export CSV for Jira Import
        </Button>
        <Button onClick={onExportJSON} variant="outline" className="gap-2" data-testid="button-export-json">
          <FileJson className="h-4 w-4" />
          Export JSON for REST API
        </Button>
      </div>

      <Tabs defaultValue="csv" className="w-full">
        <TabsList>
          <TabsTrigger value="csv" data-testid="tab-csv-preview">CSV Preview</TabsTrigger>
          <TabsTrigger value="json" data-testid="tab-json-preview">JSON Preview</TabsTrigger>
        </TabsList>
        <TabsContent value="csv">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base">CSV Structure</CardTitle>
                <CardDescription>
                  First {Math.min(10, issues.length)} of {issues.length} issues
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(csvPreview)}
                className="gap-2"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] rounded-md border bg-muted/50 p-4">
                <pre className="text-xs font-mono whitespace-pre overflow-x-auto">
                  {csvPreview}
                </pre>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="json">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base">REST API Payload Structure</CardTitle>
                <CardDescription>Sample of 3 issues formatted for Jira REST API</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(jsonPreview)}
                className="gap-2"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] rounded-md border bg-muted/50 p-4">
                <pre className="text-xs font-mono whitespace-pre overflow-x-auto text-green-700 dark:text-green-400">
                  {jsonPreview}
                </pre>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jira Import Instructions</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm dark:prose-invert max-w-none">
          <ol className="text-sm space-y-2">
            <li>
              <strong>CSV Import (Recommended for first import):</strong>
              <ul className="mt-1 text-muted-foreground">
                <li>Go to Jira Project Settings, then External System Import</li>
                <li>Select CSV and upload the exported file</li>
                <li>Map the custom fields (Requirement IDs, Compliance Impact, Specification Source)</li>
                <li>Import in batches of 250 issues for large backlogs</li>
              </ul>
            </li>
            <li>
              <strong>REST API (Full automation):</strong>
              <ul className="mt-1 text-muted-foreground">
                <li>Use POST /rest/api/3/issue for each issue</li>
                <li>Create Epics first, then Stories linked to Epics, then Tasks</li>
                <li>Use the issue keys returned to create dependency links</li>
              </ul>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
