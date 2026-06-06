import { Terminal } from "lucide-react";
import { Button } from "./button";
import { Card, CardContent } from "./card";

type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex min-h-72 flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="rounded-lg border border-card-border bg-muted p-3 text-accent-cyan">
          <Terminal />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{title}<span className="animate-blink">_</span></h2>
          <p className="max-w-xl text-sm text-muted-foreground">{description}</p>
        </div>
        {actionLabel ? (
          <Button type="button" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
