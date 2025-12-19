import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { X } from "lucide-react";
import type { GeneratedJiraIssue, ArchitectureComponent, AssigneeRole, WorkflowStatus } from "@shared/schema";
import { architectureComponents, assigneeRoles, workflowStatuses } from "@shared/schema";
import { useState } from "react";

const editFormSchema = z.object({
  summary: z.string().min(1, "Summary is required"),
  description: z.string().min(1, "Description is required"),
  component: z.enum(architectureComponents),
  assignee: z.enum(assigneeRoles),
  acceptanceCriteria: z.string(),
  storyPoints: z.coerce.number().min(0).max(100).optional(),
  status: z.enum(workflowStatuses),
  complianceImpact: z.boolean(),
});

type EditFormData = z.infer<typeof editFormSchema>;

interface IssueEditPanelProps {
  issue: GeneratedJiraIssue | null;
  open: boolean;
  onClose: () => void;
  onSave: (id: string, data: Partial<GeneratedJiraIssue>) => void;
}

export function IssueEditPanel({ issue, open, onClose, onSave }: IssueEditPanelProps) {
  const [requirementIds, setRequirementIds] = useState<string[]>(issue?.requirementIds || []);
  const [newReqId, setNewReqId] = useState("");

  const form = useForm<EditFormData>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      summary: issue?.summary || "",
      description: issue?.description || "",
      component: issue?.component || "User Interaction Layer",
      assignee: issue?.assignee || "Frontend Developer",
      acceptanceCriteria: issue?.acceptanceCriteria || "",
      storyPoints: issue?.storyPoints || 0,
      status: issue?.status || "Backlog",
      complianceImpact: issue?.complianceImpact || false,
    },
  });

  const handleSubmit = (data: EditFormData) => {
    if (!issue) return;
    onSave(issue.id, {
      ...data,
      requirementIds,
    });
    onClose();
  };

  const addRequirementId = () => {
    if (newReqId.trim() && !requirementIds.includes(newReqId.trim())) {
      setRequirementIds([...requirementIds, newReqId.trim()]);
      setNewReqId("");
    }
  };

  const removeRequirementId = (id: string) => {
    setRequirementIds(requirementIds.filter((r) => r !== id));
  };

  if (!issue) return null;

  return (
    <Sheet open={open} onOpenChange={() => onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto" data-testid="panel-issue-edit">
        <SheetHeader>
          <SheetTitle>Edit Issue</SheetTitle>
          <SheetDescription className="font-mono">{issue.id}</SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 py-6">
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Summary</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-issue-summary" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={4} data-testid="input-issue-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="acceptanceCriteria"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Acceptance Criteria</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} data-testid="input-issue-acceptance-criteria" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="component"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Component</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-issue-component">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {architectureComponents.map((comp) => (
                          <SelectItem key={comp} value={comp}>
                            {comp}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignee"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignee</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-issue-assignee">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {assigneeRoles.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-issue-status">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {workflowStatuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="storyPoints"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Story Points</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        {...field}
                        data-testid="input-issue-story-points"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormLabel>Requirement IDs</FormLabel>
              <div className="mt-2 flex flex-wrap gap-2">
                {requirementIds.map((id) => (
                  <Badge
                    key={id}
                    variant="secondary"
                    className="gap-1 font-mono"
                    data-testid={`requirement-tag-${id}`}
                  >
                    {id}
                    <button
                      type="button"
                      onClick={() => removeRequirementId(id)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <Input
                  placeholder="Add requirement ID (e.g., R1)"
                  value={newReqId}
                  onChange={(e) => setNewReqId(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRequirementId())}
                  data-testid="input-new-requirement-id"
                />
                <Button type="button" variant="secondary" onClick={addRequirementId}>
                  Add
                </Button>
              </div>
            </div>

            <FormField
              control={form.control}
              name="complianceImpact"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Compliance Impact</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Enable if this issue has regulatory or audit requirements
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-compliance-impact"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <SheetFooter className="gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-edit">
                Cancel
              </Button>
              <Button type="submit" data-testid="button-save-issue">
                Save Changes
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
