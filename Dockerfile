FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.14.0 --activate

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM deps AS builder
COPY . .
RUN pnpm build

FROM base AS runner
ENV NODE_ENV=production
ENV CODEX_USAGE_DB=/app/data/codex-usage.sqlite
WORKDIR /app
COPY --from=builder /app ./
RUN mkdir -p /app/data /app/backups
EXPOSE 3000
CMD ["pnpm", "start"]
