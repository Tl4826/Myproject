# Final assessment evidence — 29 November 2026

Baseline assessed commit: `5aa63d4`, trial score 6.5/10. This index records actual changes and verification; it is not a self-awarded final grade.

| Rubric | Evidence | Status / limitations |
|---|---|---|
| 1(b), 2(a) | [PR #63](https://github.com/Tl4826/Myproject/pull/63), [wireframes](WIREFRAMES.md), [responsive report](RESPONSIVE_REPORT.md) | Eight retrospective route wireframes. The sign-in and registration diagrams cover desktop and mobile. The comparison links to source and the available screenshots. [Figma and exports tracked in #95](https://github.com/Tl4826/Myproject/issues/95). |
| 1(c), 1(d), 1(e) | [PR #65](https://github.com/Tl4826/Myproject/pull/65), [Project Plan](PROJECT_PLAN.md), linked issues #62, #64, #66, #68, #70 and PRs #63, #65, #67, #69, #71 | Actual recent issue/branch/PR practice and documented historical milestones. [PR #78](https://github.com/Tl4826/Myproject/pull/78) merged; #77 closed. Five milestone due dates are documented per the contributor's report; independent milestone and official deadline verification remains with the team. Historical contributions cannot be rewritten. |
| 3(a) | [PR #69](https://github.com/Tl4826/Myproject/pull/69), [schema extension and ERD](ACCOUNT_SCHEMA_PROPOSAL.md), [SQL CI](https://github.com/Tl4826/Myproject/actions/runs/46053044750) | The migration is recorded as applied. The Neon catalog check confirmed seven tables, RLS on the three new tables, and 14 constraints. The root MySQL prototype has been removed. API and UI integration for profile, plan and saved report metadata is pending. |
| 3(c) | [PR #71](https://github.com/Tl4826/Myproject/pull/71), [Next runtime](NEXT_RUNTIME_READS.md), [Neon-backed CI](https://github.com/Tl4826/Myproject/actions/runs/46216367869) | The opt-in handler passed account isolation checks with the mock API. PR #91 also ran the handler on localhost in CI and read through the existing Neon-backed API with two synthetic accounts. Deployment of the separate runtime is tracked in [#70](https://github.com/Tl4826/Myproject/issues/70). |
| 4(a) | [Latest mock-API Lighthouse report](evidence/TASK4_RESULTS.md#final-verification--29-november-2026), [production numeric evidence](https://github.com/Tl4826/Myproject/actions/runs/46116160281/artifacts/15251229313) | `/home` scored 100/100/100/100 on both mobile and desktop on the review commit with the local mock API. The release measured on 28 November scored 90/100/96/100 on mobile and 100/100/100/100 on desktop. Scores are Performance, Accessibility, Best Practices and SEO. |
| 4(b) | [Task 4 results](evidence/TASK4_RESULTS.md), [final evidence on #66](https://github.com/Tl4826/Myproject/issues/66#issuecomment-7246628548), [consent and route exclusion CI](https://github.com/Tl4826/Myproject/actions/runs/46182759631) | The closed issue records public-route GA4 coverage, a preview Sentry receipt and the CI check that private routes are excluded. |
| 5(a), 5(b) | [CaRảnh review and response](https://github.com/letuanlocc/basic_web/issues/83), [Remi draft](feedback/REMI_OUTGOING_REVIEW.md), [received peer feedback](PEER_FEEDBACK.md) | CaRảnh responded and linked the fixes. Remi's review is awaiting submission by a team member with access after the earlier GitHub integration returned HTTP 403. |
| AI and release | [Food100 evaluation](../ml/FOOD100_EVALUATION.md), [release verification](VERCEL.md), [review PR #94](https://github.com/Tl4826/Myproject/pull/94) | ONNX Runtime pilot: 115/124 Top-1 and 121/124 Top-3 over 5 classes. The review adds explicit confirmation for uncertain scans and a workflow that audits the committed dependencies and checks Food100 on both public domains. |

## Final demo checklist

- Confirm the latest production deployment and test actual login, scan, diary edit/delete and report with synthetic data.
- Show the six wireframes alongside responsive screenshots, Project Plan, GitHub issues/PRs, ERD and real schema catalog.
- Demonstrate Next runtime route only on a verified runtime build; distinguish it from static production. Full migration PR #75 was closed unmerged after failed deployment; track #70 without changing stable production.
- Show the recorded production Lighthouse results and the dashboard evidence linked from #66.
- Post Remi peer review with an authorized account and record their response.
- Confirm official submission deadline and actual team contribution evidence.

PR #74 was closed unmerged because #76 superseded it. PR #72 and #78 are merged. Do not reopen superseded PRs. No grade is guaranteed. Instructors should assess the implementation, verified evidence, and final demo against the published rubric.
