# syntax=docker/dockerfile:1
# Parimi QA Factory - the unattended Section 7 factory as one image.
# Point it at any sample app (ParimiPractice is the built-in example) and it
# runs the same loop the GitHub workflow runs: plan -> generate -> verify ->
# flaky check -> heal -> report, plus the dashboard/Allure evidence pack.
#
# Base: the official Playwright image, pinned by digest. It already carries
# the browsers, their system dependencies and a Node LTS runtime; ffmpeg
# (dashboard GIF capture) and a JRE (Allure) are added below.
FROM mcr.microsoft.com/playwright:v1.64.1-noble@sha256:2f05f8a734509a7b3f26a912639488ee08f58a7b292d14d62271bcff9038768f

LABEL org.opencontainers.image.title="Parimi QA Factory" \
      org.opencontainers.image.description="Unattended QA factory: Jira intake, Codex planner/generator, Playwright verification, TMAP run report, Allure evidence" \
      org.opencontainers.image.source="https://github.com/carexskills/parimi-qa-factory" \
      org.opencontainers.image.licenses="UNLICENSED"

USER root
# Java for Allure report generation; git for the healer's commits; gh for
# pull requests and the doctor's connectivity checks.
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      openjdk-21-jre-headless \
      ffmpeg \
      git \
      curl \
      ca-certificates \
      gh \
 && rm -rf /var/lib/apt/lists/* \
 && npm install -g @openai/codex@0.172.0 \
 && npm cache clean --force

# The factory tree. Dependencies are installed from the lockfile first so a
# source-only change does not bust the dependency layer.
WORKDIR /opt/qa-factory
COPY package.json package-lock.json ./
RUN npm ci && npx playwright install --with-deps chromium
COPY playwright.config.ts ./
COPY scripts/ scripts/
COPY .codex/ .codex/
COPY environments/ environments/
COPY specs/ specs/
COPY tests/ tests/
COPY pages/ pages/
COPY fixtures/ fixtures/
COPY docs/runbook.md docs/

# Everything the factory writes at runtime (auth bundle, reports, healed
# specs) lands in locations the non-root user owns.
RUN mkdir -p /work \
 && chown -R pwuser:pwuser /opt/qa-factory /work
USER pwuser
ENV HOME=/home/pwuser \
    QA_FACTORY_ROOT=/opt/qa-factory \
    QA_FACTORY_WORK=/work

# The image is a toolbox: run the doctor, the onboarding wizard, or any
# factory script. See the README quickstart.
CMD ["bash"]
