import { useQuery } from "@tanstack/react-query";
import { TraceabilityView } from "@/components/traceability-view";
import { SummaryCards } from "@/components/summary-cards";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { GeneratedJiraIssue, ParsedRequirement } from "@shared/schema";

interface TraceabilityData {
  requirements: ParsedRequirement[];
  issues: GeneratedJiraIssue[];
}

export default function TraceabilityPage() {
  const { data, isLoading } = useQuery<TraceabilityData>({
    queryKey: ["/api/traceability"],
  });

  const issues = data?.issues || [];
  const requirements = data?.requirements || [];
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

  return (
    <div className="container mx-auto max-w-7xl py-8 px-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Traceability Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            View requirement-to-issue mapping and SDDD traceability
          </p>
        </div>
        <Link href="/export">
          <Button className="gap-2" data-testid="button-continue-to-export-from-trace">
            Continue to Export
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {issues.length > 0 && (
        <div className="mb-6">
          <SummaryCards
            totalIssues={issues.length}
            epicsCount={epics.length}
            blockedCount={blockedCount}
            readyForExport={readyCount}
          />
        </div>
      )}

      <TraceabilityView requirements={requirements} issues={issues} />
    </div>
  );
}
