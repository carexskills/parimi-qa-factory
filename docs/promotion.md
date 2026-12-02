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

## Which image to dispatch

Dispatch the digest of the newest app release that has a **green** promote
run against your `qa_ref`. Find it without opening logs:

```bash
gh run list --workflow=promote.yml --limit 5
gh run view <run-id>                                   # jobs, results, annotations
gh run view --job <summary-job-id> --log               # the promotion record: the digest that travelled
```

The suite on `main` grows with the course. An image that was green against an
older `main` can fail against today's: the original released course image
(`100daysofxproject/parimipractice:1.0.0`) predates the booking suite and is
red against `qa_ref=main`. The current released course image is release tag
`sha-32f289a`, digest
`ghcr.io/carexskills/parimi-qa-factory/parimipractice-app@sha256:05893a0d647070ee6d67628acd0a7d6e3e621ce2ceb19bd4e3e4673589a41ae0`,
green against `qa_ref=main` in promote run 46930448412.

## Stage gates

| Stage | Environment | Tests | Writes against the app |
|---|---|---|---|
| preview | preview | `@smoke` | yes (throwaway volume) |
| int | int | `@smoke` | yes |
| uat | uat | full suite | yes (volume wiped only when dispatch asks) |
| prod-sim | prod-sim | `@readonly` | never |

## Build provenance

Since 2026-11-30 the app source repo holds the real ParimiPractice source
(recovered file-for-file from the released 1.0.0 image) with the original
root `Dockerfile`, so `release.yml` builds a real image per commit. Before
that date the repo held only `docs/SPEC.md`, and the workflow pinned the
released course image (`100daysofxproject/parimipractice:1.0.0`) and
e-tagged it with the app commit SHA, logging `PINNED, not built`. The
promotion mechanics were identical either way: one immutable digest,
deployed to each environment, tested per stage, halted on failure.

## Production notes

- The release workflow also lives in the app repo and triggers on push; it
  needs the repo secret `QA_FACTORY_DISPATCH_PAT` (Actions: write on this
  repo) to dispatch `promote.yml` here. Until that secret is set, this
  repo's polling copy (every 15 min) is the active path.
- In production the app build, the test selection and the deploy targets are
  the real ones (registry, then real preview/int/uat/prod infrastructure);
  the digest rule and the halt rule stay exactly as they are here.
