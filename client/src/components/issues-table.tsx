import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  StatusBadge,
  IssueTypeBadge,
  ComponentBadge,
  AssigneeBadge,
  RequirementBadge,
} from "@/components/status-badge";
import { Pencil, Eye, Search, Filter } from "lucide-react";
import type { GeneratedJiraIssue, IssueType, ArchitectureComponent, WorkflowStatus } from "@shared/schema";

interface IssuesTableProps {
  issues: GeneratedJiraIssue[];
  onEditIssue: (issue: GeneratedJiraIssue) => void;
  onViewIssue: (issue: GeneratedJiraIssue) => void;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}

export function IssuesTable({
  issues,
  onEditIssue,
  onViewIssue,
  selectedIds = [],
  onSelectionChange,
}: IssuesTableProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<IssueType | "all">("all");
  const [componentFilter, setComponentFilter] = useState<ArchitectureComponent | "all">("all");
  const [statusFilter, setStatusFilter] = useState<WorkflowStatus | "all">("all");

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      search === "" ||
      issue.summary.toLowerCase().includes(search.toLowerCase()) ||
      issue.id.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || issue.issueType === typeFilter;
    const matchesComponent = componentFilter === "all" || issue.component === componentFilter;
    const matchesStatus = statusFilter === "all" || issue.status === statusFilter;
    return matchesSearch && matchesType && matchesComponent && matchesStatus;
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredIssues.length) {
      onSelectionChange?.([]);
    } else {
      onSelectionChange?.(filteredIssues.map((i) => i.id));
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange?.(selectedIds.filter((i) => i !== id));
    } else {
      onSelectionChange?.([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search issues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-issues"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as IssueType | "all")}>
            <SelectTrigger className="w-[130px]" data-testid="select-type-filter">
              <SelectValue placeholder="Issue Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Epic">Epic</SelectItem>
              <SelectItem value="Story">Story</SelectItem>
              <SelectItem value="Task">Task</SelectItem>
              <SelectItem value="Sub-task">Sub-task</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={componentFilter}
            onValueChange={(v) => setComponentFilter(v as ArchitectureComponent | "all")}
          >
            <SelectTrigger className="w-[180px]" data-testid="select-component-filter">
              <SelectValue placeholder="Component" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Components</SelectItem>
              <SelectItem value="User Interaction Layer">User Interaction Layer</SelectItem>
              <SelectItem value="Conversational Engine">Conversational Engine</SelectItem>
              <SelectItem value="Integration Layer">Integration Layer</SelectItem>
              <SelectItem value="Escalation Management">Escalation Management</SelectItem>
              <SelectItem value="Data Security & Compliance">Data Security & Compliance</SelectItem>
              <SelectItem value="Monitoring & Analytics">Monitoring & Analytics</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as WorkflowStatus | "all")}>
            <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Backlog">Backlog</SelectItem>
              <SelectItem value="Ready">Ready</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="In Review">In Review</SelectItem>
              <SelectItem value="Blocked">Blocked</SelectItem>
              <SelectItem value="Done">Done</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {onSelectionChange && (
                <TableHead className="w-[40px]">
                  <Checkbox
                    checked={filteredIssues.length > 0 && selectedIds.length === filteredIssues.length}
                    onCheckedChange={toggleSelectAll}
                    data-testid="checkbox-select-all"
                  />
                </TableHead>
              )}
              <TableHead className="w-[80px]">Type</TableHead>
              <TableHead className="w-[100px]">Issue Key</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead className="w-[160px]">Component</TableHead>
              <TableHead className="w-[140px]">Assignee</TableHead>
              <TableHead className="w-[120px]">Requirements</TableHead>
              <TableHead className="w-[100px]">Status</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredIssues.length === 0 ? (
              <TableRow>
                <TableCell colSpan={onSelectionChange ? 9 : 8} className="h-24 text-center">
                  <p className="text-muted-foreground">No issues found</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredIssues.map((issue, index) => (
                <TableRow
                  key={issue.id}
                  className={index % 2 === 0 ? "bg-background" : "bg-muted/20"}
                  data-testid={`row-issue-${issue.id}`}
                >
                  {onSelectionChange && (
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(issue.id)}
                        onCheckedChange={() => toggleSelect(issue.id)}
                        data-testid={`checkbox-issue-${issue.id}`}
                      />
                    </TableCell>
                  )}
                  <TableCell>
                    <IssueTypeBadge type={issue.issueType} />
                  </TableCell>
                  <TableCell className="font-mono text-sm">{issue.id}</TableCell>
                  <TableCell className="max-w-[300px] truncate font-medium">{issue.summary}</TableCell>
                  <TableCell>
                    <ComponentBadge component={issue.component} compact />
                  </TableCell>
                  <TableCell>
                    <AssigneeBadge role={issue.assignee} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {issue.requirementIds.slice(0, 2).map((req) => (
                        <RequirementBadge key={req} id={req} />
                      ))}
                      {issue.requirementIds.length > 2 && (
                        <span className="text-xs text-muted-foreground">
                          +{issue.requirementIds.length - 2}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={issue.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEditIssue(issue)}
                        data-testid={`button-edit-issue-${issue.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onViewIssue(issue)}
                        data-testid={`button-view-issue-${issue.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {filteredIssues.length} of {issues.length} issues
        </span>
        {selectedIds.length > 0 && <span>{selectedIds.length} selected</span>}
      </div>
    </div>
  );
}
