# Promotion: build once, deploy by digest

How a change to the ParimiPractice app reaches each environment, and why the
pipeline is built this way. This is the SDLC half of the factory: `factory.yml`
creates and heals tests for a Jira ticket; `release.yml` + `promote.yml` move
the application itself through the stage ladder.

## The rule

Build one image. Never rebuild per environment. Deploy the exact same digest
to preview, then int, then uat, then prod-sim, and test at each stage. A stage
that fails halts promotion: later environments never see that build.

A tag (`sha-905b04d`, `1.0.0`) is a name someone can point at different bytes
later. A digest (`ghcr.io/...@sha256:...`) is the bytes. Promotion therefore
resolves the tag to a digest once, in the `resolve` job, and every stage
deploys `APP_IMAGE=<repo>@<digest>`. `environments/compose.yml` takes the
image from `APP_IMAGE` and defaults to the released course image.

## The moving parts

- `release.yml` watches the app source repo (`carexskills/parimipractice-app`,
  polled on a schedule plus manual dispatch). For the HEAD commit it produces
  exactly one image tagged `sha-<shortsha>`, pushes it to GHCR, and triggers
  `promote.yml`. The registry is the state: a commit whose `sha-<shortsha>`
  tag already exists in GHCR has been released, so polls are no-ops.
- `promote.yml` runs the ladder. Each stage is a job bound to its GitHub
  Environment (which holds that environment's secrets), starts the pinned
  digest with `scripts/env.sh up <env>`, runs that stage's tests, and stops
  the stack. `needs:` chains are the halt: a failed stage skips every later
  stage and the summary job records where promotion stopped.
- The QA tests promote alongside the image: every stage checks out the QA repo
  at the run's `qa_ref` (default `main`; pass a ticket branch such as
  `factory/pp-8` to promote a ticket's tests with the build).

## Stage gates

| Stage | Environment | Tests | Writes against the app |
|---|---|---|---|
| preview | preview | `@smoke` | yes (throwaway volume) |
| int | int | `@smoke` | yes |
| uat | uat | full suite | yes (volume wiped only when dispatch asks) |
| prod-sim | prod-sim | `@readonly` | never |

## Today's honest limitation

The app source repo currently holds only `docs/SPEC.md`; there is no
Dockerfile to build. Until the source lands, `release.yml` pins the released
course image (`100daysofxproject/parimipractice:1.0.0`) and re-tags it with
the app commit SHA, logging `PINNED, not built`. The promotion mechanics are
fully real: one immutable digest, deployed to each environment, tested per
stage, halted on failure. When `apps/*/Dockerfile` exists, the docker build
path replaces the pin with no downstream changes.

## Production notes

- In production the release workflow lives in the app repo and triggers on
  push; it sits in this repo for now because the automation token is
  read-only on the app repo.
- In production the app build, the test selection and the deploy targets are
  the real ones (registry, then real preview/int/uat/prod infrastructure);
  the digest rule and the halt rule stay exactly as they are here.
