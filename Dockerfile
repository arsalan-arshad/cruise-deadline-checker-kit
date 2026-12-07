# Static Next.js export → served on Railway.
# Build produces `out/` via next.config `output: "export"`.
# Do not use `serve -s` (SPA mode): it rewrites all paths to index.html and breaks line pages.

FROM node:20-bookworm-slim AS build
WORKDIR /app

# Railway injects service variables (including NEXT_PUBLIC_SITE_URL) into the build
# environment. Do not ARG-default it to example.com — that overrides the live host.
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .
RUN npm run build \
  && test -d out \
  || (echo "Build did not produce out/. Set next.config output: \"export\"." >&2 && exit 1)

FROM node:20-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

RUN npm install --global serve@14.2.4 \
  && useradd --system --uid 1001 --create-home appuser

COPY --from=build --chown=appuser:appuser /app/out ./out

USER appuser
EXPOSE 3000

# Serve static files as real paths (directories with index.html). No SPA fallback.
CMD ["sh", "-c", "serve out -l tcp://0.0.0.0:${PORT}"]
