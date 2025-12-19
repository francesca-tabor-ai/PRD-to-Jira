import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { IssuesTable } from "@/components/issues-table";
import { IssueEditPanel } from "@/components/issue-edit-panel";
import { IssueViewPanel } from "@/components/issue-view-panel";
import { SummaryCards } from "@/components/summary-cards";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, FileText, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { GeneratedJiraIssue } from "@shared/schema";

export default function ReviewPage() {
  const { toast } = useToast();
  const [editingIssue, setEditingIssue] = useState<GeneratedJiraIssue | null>(null);
  const [viewingIssue, setViewingIssue] = useState<GeneratedJiraIssue | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: issues = [], isLoading } = useQuery<GeneratedJiraIssue[]>({
    queryKey: ["/api/issues"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<GeneratedJiraIssue> }) => {
      return await apiRequest("PATCH", `/api/issues/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      toast({
        title: "Issue updated",
        description: "Changes saved successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    },
  });

  const handleSaveIssue = (id: string, data: Partial<GeneratedJiraIssue>) => {
    updateMutation.mutate({ id, data });
  };

  const epics = issues.filter((i) => i.issueType === "Epic");
  const blockedCount = issues.filter((i) => i.status === "Blocked").length;
  const readyCount = issues.filter((i) => i.status !== "Blocked").length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="container mx-auto max-w-5xl py-8 px-6">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No Issues Generated Yet</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Upload and parse specification documents to generate Jira issues
          </p>
          <Link href="/">
            <Button>Go to Upload</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl py-8 px-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Review & Edit Issues</h1>
          <p className="text-muted-foreground mt-1">
            Review generated Jira issues and make adjustments before export
          </p>
        </div>
        <Link href="/export">
          <Button className="gap-2" data-testid="button-continue-to-export">
            Continue to Export
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <SummaryCards
          totalIssues={issues.length}
          epicsCount={epics.length}
          blockedCount={blockedCount}
          readyForExport={readyCount}
        />
      </div>

      <IssuesTable
        issues={issues}
        onEditIssue={setEditingIssue}
        onViewIssue={setViewingIssue}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
      />

      <IssueEditPanel
        issue={editingIssue}
        open={!!editingIssue}
        onClose={() => setEditingIssue(null)}
        onSave={handleSaveIssue}
      />

      <IssueViewPanel
        issue={viewingIssue}
        open={!!viewingIssue}
        onClose={() => setViewingIssue(null)}
      />
    </div>
  );
}
