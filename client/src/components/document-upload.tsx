import { useCallback, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FileUp, X, FileText, FileCheck, Loader2 } from "lucide-react";

interface UploadedFile {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "uploaded" | "error";
  documentType?: string;
}

interface DocumentUploadProps {
  onFilesUploaded: (files: { filename: string; content: string; fileType: string }[]) => void;
  isProcessing?: boolean;
}

const documentTypes = ["PRD", "Architecture", "Sprint Plan", "SDDD", "Implementation Plan"];

export function DocumentUpload({ onFilesUploaded, isProcessing }: DocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const processFile = async (file: File): Promise<UploadedFile> => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const uploadedFile: UploadedFile = {
      id,
      file,
      progress: 0,
      status: "uploading",
      documentType: detectDocumentType(file.name),
    };

    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          clearInterval(interval);
          resolve({ ...uploadedFile, progress: 100, status: "uploaded" });
        } else {
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, progress: Math.min(progress, 99) } : f))
          );
        }
      }, 100);
    });
  };

  const detectDocumentType = (filename: string): string => {
    const lower = filename.toLowerCase();
    if (lower.includes("prd") || lower.includes("requirement")) return "PRD";
    if (lower.includes("arch") || lower.includes("design")) return "Architecture";
    if (lower.includes("sprint")) return "Sprint Plan";
    if (lower.includes("sddd") || lower.includes("spec")) return "SDDD";
    if (lower.includes("impl") || lower.includes("plan")) return "Implementation Plan";
    return "PRD";
  };

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file) => file.type === "text/plain" || file.name.endsWith(".txt") || file.name.endsWith(".md")
    );

    if (droppedFiles.length === 0) return;

    const initialFiles: UploadedFile[] = droppedFiles.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
      file,
      progress: 0,
      status: "uploading" as const,
      documentType: detectDocumentType(file.name),
    }));

    setFiles((prev) => [...prev, ...initialFiles]);

    const processedFiles = await Promise.all(initialFiles.map((f) => processFile(f.file)));
    setFiles((prev) =>
      prev.map((f) => {
        const processed = processedFiles.find((p) => p.id === f.id);
        return processed || f;
      })
    );
  }, []);

  const handleFileInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const initialFiles: UploadedFile[] = selectedFiles.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
      file,
      progress: 0,
      status: "uploading" as const,
      documentType: detectDocumentType(file.name),
    }));

    setFiles((prev) => [...prev, ...initialFiles]);

    const processedFiles = await Promise.all(initialFiles.map((f) => processFile(f.file)));
    setFiles((prev) =>
      prev.map((f) => {
        const processed = processedFiles.find((p) => p.id === f.id);
        return processed || f;
      })
    );

    e.target.value = "";
  }, []);

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleParseDocuments = async () => {
    const uploadedFiles = files.filter((f) => f.status === "uploaded");
    const fileContents = await Promise.all(
      uploadedFiles.map(async (f) => {
        const content = await f.file.text();
        return {
          filename: f.file.name,
          content,
          fileType: f.documentType || "PRD",
        };
      })
    );
    onFilesUploaded(fileContents);
  };

  const uploadedCount = files.filter((f) => f.status === "uploaded").length;

  return (
    <div className="space-y-6">
      <Card
        className={`relative border-2 border-dashed transition-colors ${
          isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="dropzone-upload"
      >
        <CardContent className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <FileUp className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-semibold">Upload Specification Documents</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Drag and drop your PRD, Architecture, Sprint Plans, or SDDD documents
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {documentTypes.map((type) => (
              <Badge key={type} variant="secondary" className="text-xs">
                {type}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">or</span>
            <Button variant="outline" size="sm" asChild>
              <label className="cursor-pointer">
                Browse Files
                <input
                  type="file"
                  className="hidden"
                  accept=".txt,.md"
                  multiple
                  onChange={handleFileInput}
                  data-testid="input-file-upload"
                />
              </label>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Supports .txt and .md files</p>
        </CardContent>
      </Card>

      {files.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-medium">Uploaded Documents ({uploadedCount})</h4>
              {uploadedCount > 0 && (
                <Button
                  onClick={handleParseDocuments}
                  disabled={isProcessing}
                  data-testid="button-parse-documents"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Parse Documents"
                  )}
                </Button>
              )}
            </div>
            <div className="space-y-3">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-3 rounded-md border p-3"
                  data-testid={`file-item-${file.id}`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                    {file.status === "uploaded" ? (
                      <FileCheck className="h-5 w-5 text-green-600" />
                    ) : (
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">{file.file.name}</p>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {file.documentType}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {(file.file.size / 1024).toFixed(1)} KB
                    </p>
                    {file.status === "uploading" && (
                      <Progress value={file.progress} className="mt-1 h-1" />
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(file.id)}
                    disabled={isProcessing}
                    data-testid={`button-remove-file-${file.id}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
