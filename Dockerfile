FROM node:24-bookworm-slim

WORKDIR /app

COPY apps/stockguard/package.json apps/stockguard/pnpm-lock.yaml apps/stockguard/pnpm-workspace.yaml ./apps/stockguard/
RUN corepack enable && cd apps/stockguard && pnpm install --frozen-lockfile --prod=false

COPY apps/stockguard/tsconfig.json ./apps/stockguard/
COPY apps/stockguard/src ./apps/stockguard/src
RUN cd apps/stockguard && pnpm build

ENV NODE_ENV=production
ENV DEMO_MODE=false
EXPOSE 3000
CMD ["node", "apps/stockguard/dist/server.js"]
