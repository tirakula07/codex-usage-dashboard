import { addDays, differenceInCalendarDays, formatISO, parseISO, startOfDay, subDays } from "date-fns";
import { estimateCostUsd } from "@/lib/pricing";
import type { DailyMetric, EventLike, SessionAggregate, Streaks } from "./types";

function minIso(a: string | null, b: string | null) {
  if (!a) return b;
  if (!b) return a;
  return a < b ? a : b;
}

function maxIso(a: string | null, b: string | null) {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

export function toDay(value: string | null) {
  if (!value) {
    return null;
  }
  return value.slice(0, 10);
}

export function aggregateSessions(events: EventLike[]) {
  const sessions = new Map<string, SessionAggregate>();

  for (const event of events) {
    const existing = sessions.get(event.externalSessionId) ?? {
      externalSessionId: event.externalSessionId,
      projectPath: null,
      projectName: null,
      repoName: null,
      startedAt: null,
      endedAt: null,
      model: null,
      provider: null,
      userMessageCount: 0,
      assistantMessageCount: 0,
      toolCallCount: 0,
      inputTokens: 0,
      cachedInputTokens: 0,
      outputTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: null,
    };

    existing.startedAt = minIso(existing.startedAt, event.timestamp);
    existing.endedAt = maxIso(existing.endedAt, event.timestamp);
    existing.model = existing.model ?? event.model;
    existing.provider = existing.provider ?? event.provider;
    existing.projectPath = existing.projectPath ?? event.projectPath;
    existing.projectName = existing.projectName ?? event.projectName;
    existing.repoName = existing.repoName ?? event.projectName;
    existing.userMessageCount += event.role === "user" ? 1 : 0;
    existing.assistantMessageCount += event.role === "assistant" ? 1 : 0;
    existing.toolCallCount += event.toolCallCount;
    existing.inputTokens += event.inputTokens;
    existing.cachedInputTokens += event.cachedInputTokens;
    existing.outputTokens += event.outputTokens;
    existing.reasoningTokens += event.reasoningTokens;
    existing.totalTokens += event.totalTokens || event.inputTokens + event.cachedInputTokens + event.outputTokens + event.reasoningTokens;
    sessions.set(event.externalSessionId, existing);
  }

  return [...sessions.values()].map((session) => ({
    ...session,
    estimatedCostUsd: estimateCostUsd(session),
  }));
}

export function aggregateDailyMetrics(sessions: SessionAggregate[]) {
  const daily = new Map<string, DailyMetric & { projects: Set<string> }>();

  for (const session of sessions) {
    const day = toDay(session.startedAt);
    if (!day) {
      continue;
    }

    const existing = daily.get(day) ?? {
      day,
      sessionsCount: 0,
      projectsCount: 0,
      userMessages: 0,
      assistantMessages: 0,
      toolCalls: 0,
      inputTokens: 0,
      cachedInputTokens: 0,
      outputTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: null,
      projects: new Set<string>(),
    };

    existing.sessionsCount += 1;
    if (session.projectName) {
      existing.projects.add(session.projectName);
    }
    existing.userMessages += session.userMessageCount;
    existing.assistantMessages += session.assistantMessageCount;
    existing.toolCalls += session.toolCallCount;
    existing.inputTokens += session.inputTokens;
    existing.cachedInputTokens += session.cachedInputTokens;
    existing.outputTokens += session.outputTokens;
    existing.reasoningTokens += session.reasoningTokens;
    existing.totalTokens += session.totalTokens;
    if (session.estimatedCostUsd !== null) {
      existing.estimatedCostUsd = (existing.estimatedCostUsd ?? 0) + session.estimatedCostUsd;
    }

    daily.set(day, existing);
  }

  return [...daily.values()]
    .sort((a, b) => a.day.localeCompare(b.day))
    .map(({ projects, ...metric }) => ({
      ...metric,
      projectsCount: projects.size,
      estimatedCostUsd: metric.estimatedCostUsd === null ? null : Number(metric.estimatedCostUsd.toFixed(6)),
    }));
}

export function calculateStreaks(days: string[], referenceDay = new Date()): Streaks {
  const active = new Set(days);
  let longestStreak = 0;
  let currentRun = 0;
  const sorted = [...active].sort();

  let previous: Date | null = null;
  for (const day of sorted) {
    const date = parseISO(day);
    if (previous && differenceInCalendarDays(date, previous) === 1) {
      currentRun += 1;
    } else {
      currentRun = 1;
    }
    longestStreak = Math.max(longestStreak, currentRun);
    previous = date;
  }

  let currentStreak = 0;
  let cursor = startOfDay(referenceDay);
  if (!active.has(formatISO(cursor, { representation: "date" }))) {
    cursor = subDays(cursor, 1);
  }

  while (active.has(formatISO(cursor, { representation: "date" }))) {
    currentStreak += 1;
    cursor = subDays(cursor, 1);
  }

  return { currentStreak, longestStreak };
}

export function fillDailyRange(metrics: DailyMetric[], startDay: string, endDay: string) {
  const byDay = new Map(metrics.map((metric) => [metric.day, metric]));
  const filled: DailyMetric[] = [];
  let cursor = parseISO(startDay);
  const end = parseISO(endDay);
  while (cursor <= end) {
    const day = formatISO(cursor, { representation: "date" });
    filled.push(
      byDay.get(day) ?? {
        day,
        sessionsCount: 0,
        projectsCount: 0,
        userMessages: 0,
        assistantMessages: 0,
        toolCalls: 0,
        inputTokens: 0,
        cachedInputTokens: 0,
        outputTokens: 0,
        reasoningTokens: 0,
        totalTokens: 0,
        estimatedCostUsd: null,
      },
    );
    cursor = addDays(cursor, 1);
  }
  return filled;
}
