"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  label: string;
  value: number | string | null;
  helper: string;
  icon: LucideIcon;
  tone?: "cyan" | "violet" | "emerald" | "amber" | "rose";
  formatter?: (value: number) => string;
  delay?: number;
};

const toneClass = {
  cyan: "text-accent-cyan",
  violet: "text-accent-violet",
  emerald: "text-accent-emerald",
  amber: "text-accent-amber",
  rose: "text-accent-rose",
};

export function MetricCard({ label, value, helper, icon: Icon, tone = "cyan", formatter, delay = 0 }: MetricCardProps) {
  const reduceMotion = useReducedMotion();
  const numeric = typeof value === "number" ? value : null;
  const [display, setDisplay] = useState(numeric ?? 0);

  useEffect(() => {
    if (numeric === null || reduceMotion) {
      setDisplay(numeric ?? 0);
      return;
    }
    const start = performance.now();
    const duration = 850;
    let frame = 0;
    const tick = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(numeric * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [numeric, reduceMotion]);

  const renderedValue = useMemo(() => {
    if (typeof value === "string") {
      return value;
    }
    if (value === null) {
      return "Unknown";
    }
    return formatter ? formatter(display) : Math.round(display).toLocaleString();
  }, [display, formatter, value]);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.42, delay }}
    >
      <Card className="group overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-accent-cyan/55">
        <CardContent className="relative flex h-32 flex-col justify-between gap-3 p-4">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-cyan/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="flex items-center justify-between gap-3">
            <p className="technical-label truncate">{label}</p>
            <Icon className={cn("size-4", toneClass[tone])} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-2xl font-semibold leading-none text-foreground">{renderedValue}</p>
            <p className="mt-2 max-h-8 overflow-hidden text-xs leading-4 text-muted-foreground">{helper}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
