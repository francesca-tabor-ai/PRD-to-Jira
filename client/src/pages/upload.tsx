import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { DocumentUpload } from "@/components/document-upload";
import { ParsingProgress } from "@/components/parsing-progress";
import { SummaryCards } from "@/components/summary-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { FileText, ArrowRight, RefreshCw, Trash2 } from "lucide-react";
import type { Project, DocumentParseResult, GeneratedJiraIssue } from "@shared/schema";

interface ParsingStep {
  id: string;
  label: string;
  status: "pending" | "in-progress" | "completed" | "error";
  detail?: string;
}

export default function UploadPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [parseResult, setParseResult] = useState<DocumentParseResult | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [documents, setDocuments] = useState<{ filename: string; fileType: string }[]>([]);

  const [parsingSteps, setParsingSteps] = useState<ParsingStep[]>([
    { id: "upload", label: "Reading documents", status: "pending" },
    { id: "extract", label: "Extracting requirements", status: "pending" },
    { id: "generate", label: "Generating Jira issues", status: "pending" },
    { id: "validate", label: "Validating traceability", status: "pending" },
  ]);

  const parseMutation = useMutation({
    mutationFn: async (files: { filename: string; content: string; fileType: string }[]) => {
      const response = await apiRequest("POST", "/api/parse", { documents: files });
      return response as unknown as DocumentParseResult;
    },
    onSuccess: (data) => {
      setParseResult(data);
      setIsProcessing(false);
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      toast({
        title: "Documents parsed successfully",
        description: `Generated ${data.epics.length} epics, ${data.stories.length} stories, and ${data.tasks.length} tasks.`,
      });
    },
    onError: (error) => {
      setIsProcessing(false);
      setParsingSteps((prev) =>
        prev.map((step, i) => (i === currentStep ? { ...step, status: "error" } : step))
      );
      toast({
        title: "Parsing failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    },
  });

  const handleFilesUploaded = async (files: { filename: string; content: string; fileType: string }[]) => {
    setIsProcessing(true);
    setDocuments(files.map((f) => ({ filename: f.filename, fileType: f.fileType })));
    setCurrentStep(0);
    setProgress(0);
    setParsingSteps((prev) => prev.map((step) => ({ ...step, status: "pending" })));

    const stepDuration = 1500;
    const steps = ["upload", "extract", "generate", "validate"];

    for (let i = 0; i < steps.length - 1; i++) {
      setCurrentStep(i);
      setParsingSteps((prev) =>
        prev.map((step, idx) => (idx === i ? { ...step, status: "in-progress" } : step))
      );
      setProgress((i / steps.length) * 100);
      await new Promise((r) => setTimeout(r, stepDuration));
      setParsingSteps((prev) =>
        prev.map((step, idx) => (idx === i ? { ...step, status: "completed" } : step))
      );
    }

    setCurrentStep(3);
    setParsingSteps((prev) =>
      prev.map((step, idx) => (idx === 3 ? { ...step, status: "in-progress" } : step))
    );
    setProgress(90);

    await parseMutation.mutateAsync(files);

    setParsingSteps((prev) =>
      prev.map((step, idx) => (idx === 3 ? { ...step, status: "completed" } : step))
    );
    setProgress(100);
  };

  const handleReset = () => {
    setParseResult(null);
    setDocuments([]);
    setCurrentStep(0);
    setProgress(0);
    setParsingSteps((prev) => prev.map((step) => ({ ...step, status: "pending" })));
  };

  const allIssues: GeneratedJiraIssue[] = parseResult
    ? [...parseResult.epics, ...parseResult.stories, ...parseResult.tasks]
    : [];
  const blockedCount = allIssues.filter((i) => i.status === "Blocked").length;
  const readyCount = allIssues.filter((i) => i.status !== "Blocked").length;

  return (
    <div className="container mx-auto max-w-5xl py-8 px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Upload Specifications</h1>
        <p className="text-muted-foreground mt-1">
          Upload PRD, Architecture, Sprint Plans, or SDDD documents to generate Jira issues
        </p>
      </div>

      {isProcessing ? (
        <ParsingProgress
          steps={parsingSteps}
          currentStep={currentStep}
          totalProgress={progress}
        />
      ) : parseResult ? (
        <div className="space-y-6">
          <SummaryCards
            totalIssues={allIssues.length}
            epicsCount={parseResult.epics.length}
            blockedCount={blockedCount}
            readyForExport={readyCount}
          />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Parsed Documents</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleReset} className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Clear & Start Over
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {documents.map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-md border p-3"
                    data-testid={`parsed-doc-${i}`}
                  >
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{doc.filename}</p>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {doc.fileType}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                <p>
                  Extracted <strong>{parseResult.requirements.length}</strong> requirements | Generated{" "}
                  <strong>{parseResult.epics.length}</strong> epics,{" "}
                  <strong>{parseResult.stories.length}</strong> stories,{" "}
                  <strong>{parseResult.tasks.length}</strong> tasks
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Upload More Documents
            </Button>
            <Button onClick={() => setLocation("/review")} className="gap-2" data-testid="button-continue-to-review">
              Continue to Review
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <DocumentUpload onFilesUploaded={handleFilesUploaded} isProcessing={isProcessing} />
      )}
    </div>
  );
}
