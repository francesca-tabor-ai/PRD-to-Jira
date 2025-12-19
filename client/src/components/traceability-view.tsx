import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IssueTypeBadge, ComponentBadge, RequirementBadge } from "@/components/status-badge";
import { ChevronRight, FileText, Layers, GitBranch } from "lucide-react";
import type { GeneratedJiraIssue, ParsedRequirement } from "@shared/schema";

interface TraceabilityViewProps {
  requirements: ParsedRequirement[];
  issues: GeneratedJiraIssue[];
}

export function TraceabilityView({ requirements, issues }: TraceabilityViewProps) {
  const epics = useMemo(() => issues.filter((i) => i.issueType === "Epic"), [issues]);
  const stories = useMemo(() => issues.filter((i) => i.issueType === "Story"), [issues]);
  const tasks = useMemo(() => issues.filter((i) => i.issueType === "Task" || i.issueType === "Sub-task"), [issues]);

  const requirementToIssues = useMemo(() => {
    const map: Record<string, GeneratedJiraIssue[]> = {};
    requirements.forEach((req) => {
      map[req.id] = issues.filter((issue) => issue.requirementIds.includes(req.id));
    });
    return map;
  }, [requirements, issues]);

  const epicToChildren = useMemo(() => {
    const map: Record<string, GeneratedJiraIssue[]> = {};
    epics.forEach((epic) => {
      map[epic.id] = [...stories, ...tasks].filter((issue) => issue.parentId === epic.id);
    });
    return map;
  }, [epics, stories, tasks]);

  if (requirements.length === 0 && issues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">No Traceability Data</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Upload and parse documents to see requirement-to-issue mapping
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[600px]">
      <Card className="flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" />
            Source Requirements ({requirements.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[500px]">
            <div className="space-y-2 p-4 pt-0">
              {requirements.map((req) => {
                const linkedIssues = requirementToIssues[req.id] || [];
                return (
                  <div
                    key={req.id}
                    className="rounded-md border p-3 hover-elevate cursor-default"
                    data-testid={`requirement-item-${req.id}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <RequirementBadge id={req.id} />
                      {req.complianceImpact && (
                        <Badge variant="destructive" className="text-xs">
                          Compliance
                        </Badge>
                      )}
                    </div>
                    <h4 className="text-sm font-medium line-clamp-2">{req.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {req.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <ComponentBadge component={req.component} compact />
                      <span className="text-xs text-muted-foreground">
                        {linkedIssues.length} linked issue{linkedIssues.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <GitBranch className="h-4 w-4" />
            Traceability Mapping
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[500px]">
            <div className="space-y-3 p-4 pt-0">
              {requirements.map((req) => {
                const linkedIssues = requirementToIssues[req.id] || [];
                if (linkedIssues.length === 0) return null;
                return (
                  <div key={req.id} className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <RequirementBadge id={req.id} />
                      <ChevronRight className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {linkedIssues.length} issue{linkedIssues.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="ml-4 pl-4 border-l-2 border-dashed space-y-1">
                      {linkedIssues.map((issue) => (
                        <div
                          key={issue.id}
                          className="flex items-center gap-2 text-xs py-1"
                        >
                          <IssueTypeBadge type={issue.issueType} />
                          <span className="font-mono">{issue.id}</span>
                          <span className="text-muted-foreground truncate max-w-[150px]">
                            {issue.summary}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="h-4 w-4" />
            Jira Issues by Epic ({epics.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[500px]">
            <div className="space-y-4 p-4 pt-0">
              {epics.map((epic) => {
                const children = epicToChildren[epic.id] || [];
                return (
                  <div key={epic.id} data-testid={`epic-group-${epic.id}`}>
                    <div className="rounded-md bg-purple-100 dark:bg-purple-900/30 p-3 mb-2">
                      <div className="flex items-center gap-2 mb-1">
                        <IssueTypeBadge type="Epic" />
                        <span className="font-mono text-xs">{epic.id}</span>
                      </div>
                      <h4 className="text-sm font-medium">{epic.summary}</h4>
                      <ComponentBadge component={epic.component} compact />
                    </div>
                    {children.length > 0 && (
                      <div className="ml-4 pl-3 border-l-2 space-y-2">
                        {children.map((child) => (
                          <div
                            key={child.id}
                            className="rounded-md border p-2 text-xs"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <IssueTypeBadge type={child.issueType} />
                              <span className="font-mono">{child.id}</span>
                            </div>
                            <p className="text-muted-foreground line-clamp-1">
                              {child.summary}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
