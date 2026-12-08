# syntax=docker/dockerfile:1
FROM oven/bun:1.4.5-alpine@sha256:da816670775f4c2b4e990b6b1847cf5540dcdc721a42033dd331ce7a88ba6a3b AS dev
RUN apk add --no-cache git \
    && git config --system safe.directory /app \
    && install -d -o bun -g bun /app/node_modules
WORKDIR /app
USER bun
# The node_modules volume goes stale when the lockfile changes, so every start reinstalls; a no-op install takes milliseconds.
ENTRYPOINT ["sh", "-c", "bun install --frozen-lockfile && exec \"$@\"", "--"]
CMD ["bun", "run", "dev"]
