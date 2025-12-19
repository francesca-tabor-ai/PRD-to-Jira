import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  StatusBadge,
  IssueTypeBadge,
  ComponentBadge,
  AssigneeBadge,
  RequirementBadge,
} from "@/components/status-badge";
import { AlertTriangle, Link, FileText, Shield } from "lucide-react";
import type { GeneratedJiraIssue } from "@shared/schema";

interface IssueViewPanelProps {
  issue: GeneratedJiraIssue | null;
  open: boolean;
  onClose: () => void;
}

export function IssueViewPanel({ issue, open, onClose }: IssueViewPanelProps) {
  if (!issue) return null;

  return (
    <Sheet open={open} onOpenChange={() => onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto" data-testid="panel-issue-view">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <IssueTypeBadge type={issue.issueType} />
            <SheetTitle className="font-mono text-base">{issue.id}</SheetTitle>
          </div>
          <SheetDescription className="text-left text-foreground font-medium text-lg">
            {issue.summary}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 py-6">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={issue.status} />
            <ComponentBadge component={issue.component} />
            <AssigneeBadge role={issue.assignee} />
            {issue.complianceImpact && (
              <Badge variant="destructive" className="gap-1">
                <Shield className="h-3 w-3" />
                Compliance
              </Badge>
            )}
          </div>

          <Separator />

          <div>
            <h4 className="flex items-center gap-2 text-sm font-medium mb-2">
              <FileText className="h-4 w-4" />
              Description
            </h4>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {issue.description || "No description provided"}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2">Acceptance Criteria</h4>
            <div className="rounded-md bg-muted p-3 text-sm whitespace-pre-wrap">
              {issue.acceptanceCriteria || "No acceptance criteria defined"}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Story Points</h4>
              <p className="text-2xl font-semibold">{issue.storyPoints || "—"}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Specification Source</h4>
              <p className="text-sm text-muted-foreground">{issue.specificationSource || "—"}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2">Requirement IDs</h4>
            <div className="flex flex-wrap gap-2">
              {issue.requirementIds.length > 0 ? (
                issue.requirementIds.map((req) => <RequirementBadge key={req} id={req} />)
              ) : (
                <p className="text-sm text-muted-foreground">No requirements linked</p>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2">Labels</h4>
            <div className="flex flex-wrap gap-2">
              {issue.labels.length > 0 ? (
                issue.labels.map((label) => (
                  <Badge key={label} variant="outline" className="text-xs">
                    {label}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No labels</p>
              )}
            </div>
          </div>

          {issue.dependencies.length > 0 && (
            <div>
              <h4 className="flex items-center gap-2 text-sm font-medium mb-2">
                <Link className="h-4 w-4" />
                Dependencies
              </h4>
              <div className="space-y-1">
                {issue.dependencies.map((dep) => (
                  <div
                    key={dep}
                    className="flex items-center gap-2 text-sm font-mono text-muted-foreground"
                  >
                    <AlertTriangle className="h-3 w-3 text-amber-500" />
                    Depends on: {dep}
                  </div>
                ))}
              </div>
            </div>
          )}

          {issue.parentId && (
            <div>
              <h4 className="text-sm font-medium mb-2">Parent Issue</h4>
              <p className="text-sm font-mono text-muted-foreground">{issue.parentId}</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
