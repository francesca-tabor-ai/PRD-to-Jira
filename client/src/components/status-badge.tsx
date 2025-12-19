import { Badge } from "@/components/ui/badge";
import type { WorkflowStatus, IssueType, ArchitectureComponent, AssigneeRole } from "@shared/schema";

const statusStyles: Record<WorkflowStatus, string> = {
  Backlog: "bg-muted text-muted-foreground",
  Ready: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "In Progress": "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  "In Review": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Blocked: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  Done: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

const issueTypeStyles: Record<IssueType, string> = {
  Epic: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Story: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Task: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "Sub-task": "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
};

const componentColors: Record<ArchitectureComponent, string> = {
  "User Interaction Layer": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  "Conversational Engine": "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200",
  "Integration Layer": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  "Escalation Management": "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200",
  "Data Security & Compliance": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  "Monitoring & Analytics": "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
};

interface StatusBadgeProps {
  status: WorkflowStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge 
      variant="outline" 
      className={`${statusStyles[status]} border-0 text-xs font-medium uppercase tracking-wide`}
      data-testid={`status-badge-${status.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {status}
    </Badge>
  );
}

interface IssueTypeBadgeProps {
  type: IssueType;
}

export function IssueTypeBadge({ type }: IssueTypeBadgeProps) {
  return (
    <Badge 
      variant="outline" 
      className={`${issueTypeStyles[type]} border-0 text-xs font-medium`}
      data-testid={`issue-type-badge-${type.toLowerCase()}`}
    >
      {type}
    </Badge>
  );
}

interface ComponentBadgeProps {
  component: ArchitectureComponent;
  compact?: boolean;
}

export function ComponentBadge({ component, compact }: ComponentBadgeProps) {
  const shortNames: Record<ArchitectureComponent, string> = {
    "User Interaction Layer": "UIL",
    "Conversational Engine": "CE",
    "Integration Layer": "IL",
    "Escalation Management": "EM",
    "Data Security & Compliance": "DSC",
    "Monitoring & Analytics": "M&A",
  };

  return (
    <Badge 
      variant="outline" 
      className={`${componentColors[component]} border-0 text-xs font-medium`}
      data-testid={`component-badge-${component.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {compact ? shortNames[component] : component}
    </Badge>
  );
}

interface AssigneeBadgeProps {
  role: AssigneeRole;
}

export function AssigneeBadge({ role }: AssigneeBadgeProps) {
  return (
    <Badge variant="secondary" className="text-xs font-medium" data-testid={`assignee-badge-${role.toLowerCase().replace(/\s+/g, "-")}`}>
      {role}
    </Badge>
  );
}

interface RequirementBadgeProps {
  id: string;
}

export function RequirementBadge({ id }: RequirementBadgeProps) {
  return (
    <Badge 
      variant="outline" 
      className="font-mono text-xs font-medium bg-background"
      data-testid={`requirement-badge-${id}`}
    >
      {id}
    </Badge>
  );
}
