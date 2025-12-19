import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, FileText, Layers, CheckCircle2, AlertTriangle, Cog } from "lucide-react";

interface ParsingStep {
  id: string;
  label: string;
  status: "pending" | "in-progress" | "completed" | "error";
  detail?: string;
}

interface ParsingProgressProps {
  steps: ParsingStep[];
  currentStep: number;
  totalProgress: number;
  error?: string;
}

export function ParsingProgress({ steps, currentStep, totalProgress, error }: ParsingProgressProps) {
  const stepIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    upload: FileText,
    extract: Cog,
    generate: Layers,
    validate: CheckCircle2,
  };

  return (
    <Card className="w-full max-w-xl mx-auto" data-testid="parsing-progress-card">
      <CardContent className="p-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
          <h3 className="text-lg font-semibold">Processing Documents</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Extracting requirements and generating Jira issues...
          </p>
        </div>

        <Progress value={totalProgress} className="h-2 mb-6" />

        <div className="space-y-3">
          {steps.map((step, index) => {
            const Icon = stepIcons[step.id] || FileText;
            const isActive = index === currentStep;
            const isCompleted = step.status === "completed";
            const isError = step.status === "error";

            return (
              <div
                key={step.id}
                className={`flex items-center gap-3 p-3 rounded-md transition-colors ${
                  isActive ? "bg-primary/5 border border-primary/20" : ""
                } ${isCompleted ? "opacity-70" : ""}`}
                data-testid={`parsing-step-${step.id}`}
              >
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full ${
                    isCompleted
                      ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                      : isError
                      ? "bg-red-100 dark:bg-red-900/30 text-red-600"
                      : isActive
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : isError ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : isActive ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium ${
                      isActive ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </p>
                  {step.detail && (
                    <p className="text-xs text-muted-foreground">{step.detail}</p>
                  )}
                </div>
                {isCompleted && (
                  <span className="text-xs text-green-600 dark:text-green-400">Done</span>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {error}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
