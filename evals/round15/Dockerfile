# syntax=docker/dockerfile:1
FROM node:26-bookworm
RUN npm i -g corepack >/dev/null 2>&1; apt-get update -qq && apt-get install -y -qq ripgrep jq >/dev/null && corepack enable
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 CI=1 NX_DAEMON=false NX_NO_CLOUD=true HUSKY=0 PUPPETEER_SKIP_DOWNLOAD=1 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 TZ=UTC
WORKDIR /w
ARG REPO PARENT KIND DATE
ADD https://codeload.github.com/${REPO}/tar.gz/${PARENT} /tmp/p.tgz
RUN mkdir -p repo && tar xzf /tmp/p.tgz -C repo --strip-components=1 && rm /tmp/p.tgz
WORKDIR /w/repo
RUN --mount=type=cache,target=/cache,id=edd15-${KIND},sharing=shared bash -c 'set -e; case $KIND in \
 yarn) yarn install --frozen-lockfile --ignore-scripts --cache-folder /cache/yarn;; \
 pnpm) pnpm install --store-dir /cache/pnpm --frozen-lockfile --ignore-scripts --package-import-method=copy;; \
 npm) npm install --before=$DATE --ignore-scripts --no-audit --no-fund --legacy-peer-deps --cache /cache/npm;; esac' > /tmp/install.log 2>&1 || { tail -30 /tmp/install.log; exit 1; }
