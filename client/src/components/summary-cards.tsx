import { Card, CardContent } from "@/components/ui/card";
import { FileText, Layers, AlertTriangle, CheckCircle } from "lucide-react";

interface SummaryCardsProps {
  totalIssues: number;
  epicsCount: number;
  blockedCount: number;
  readyForExport: number;
}

export function SummaryCards({ totalIssues, epicsCount, blockedCount, readyForExport }: SummaryCardsProps) {
  const cards = [
    {
      label: "Total Issues Generated",
      value: totalIssues,
      icon: FileText,
      color: "text-primary",
    },
    {
      label: "Epics Created",
      value: epicsCount,
      icon: Layers,
      color: "text-purple-600 dark:text-purple-400",
    },
    {
      label: "Blocked Items",
      value: blockedCount,
      icon: AlertTriangle,
      color: "text-red-600 dark:text-red-400",
    },
    {
      label: "Ready for Export",
      value: readyForExport,
      icon: CheckCircle,
      color: "text-green-600 dark:text-green-400",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="p-4" data-testid={`card-${card.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <CardContent className="flex items-center gap-4 p-0">
              <div className={`flex h-12 w-12 items-center justify-center rounded-md bg-muted ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-3xl font-semibold tabular-nums">{card.value}</p>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
