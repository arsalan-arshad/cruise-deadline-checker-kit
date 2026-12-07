# Static Next.js export → served on Railway.
# Requires package.json from BUILD_STEPS Step 0 (create-next-app + kit copy).
# Build produces `out/` via next.config `output: "export"`.

FROM node:20-bookworm-slim AS build
WORKDIR /app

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

# Railway injects PORT; bind all interfaces.
CMD ["sh", "-c", "serve -s out -l tcp://0.0.0.0:${PORT}"]
