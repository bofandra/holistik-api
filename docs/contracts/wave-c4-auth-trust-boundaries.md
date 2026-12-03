# Wave C4 — Authentication and trust-boundary alignment (EA-D07 / AC-01 / IMP-08)

Status: RECOMMENDED FOR OWNER REVIEW; documentation only, not a production security approval. Applies to Phase 1 outpatient dual FKTP/FKRTL and non-JKN. Preserves existing S01 pilot guard and published baseline API compatibility.

## Decision and scope
Choose same-origin browser session with HttpOnly, Secure, host-only cookie (SameSite=Lax or stricter where flow permits) and server-validated session-bound CSRF token for all unsafe browser requests, including login/logout and context switch as applicable (pre-auth token or equivalent explicit login-CSRF protection). Validate Origin against exact allowed origins; use restrictive CORS, never credentialed wildcard. Prefer a same-origin reverse proxy/BFF if FE/BE deploy separately. No parallel browser bearer path, no token in localStorage. Existing baseline Bearer JWT declaration remains historical/proposed for non-browser clients until reviewed, not silently deleted or enabled as a fallback. If future native/service consumers require bearer, specify issuer, audience, expiry, revocation and separate explicit route/client policy in a compatibility-reviewed contract. JWT as token format is not a browser session architecture.

Option A cookie+CSRF (selected for pilot): matches S01; reduces browser token exposure, requires CSRF and session lifecycle. Option B browser Bearer: requires a separately reviewed secure token lifecycle and changes S01 integration. Option C dual accepted mechanisms per browser route: rejected for Phase 1 due to downgrade/ambiguity and double test surface. Exact existing auth path/operationId, DTO/envelope, status schema and CSRF header name must be checked against approved S01 baseline; no new route or header frozen here. Existing S01 login, me, context and logout behavior remains the implementation target.

## Three independent trust boundaries
- Browser -> HOLISTIK: session authenticates user; server validates active organization, assignment, role, unit, purpose, action and resource ownership on each request. A client-supplied organization or capability never grants authority. Organization context switch validates assignment, rotates session identifier, invalidates prior CSRF/context, increments context epoch, and clears FE caches. In-flight commands bind original authorized organization; do not rebind queued work after switch. A stale or revoked context denies new mutations. Audit actor, org, purpose, action, resource, result, correlation and context epoch without secrets/PHI in logs.
- HOLISTIK -> external provider: server worker only; connection/contract/mapping versions pinned per organization, service, environment and direction; secret manager reference only. CE-247 single send authority, CE-249 immutable snapshot, CE-250 fenced attempt. Credential rotation preserves exact request version for response decoding. Auth/decode failure after possible mutation is AMBIGUOUS, not blind resend; pause connection when invalid credential. Non-JKN or disabled/unverified capability denies new dispatch. E-Klaim and SATUSEHAT use separately approved contracts.
- Provider -> HOLISTIK: separate inbound gateway and credential/token policy per approved version; no browser session or outbound credential reuse. Bind authenticated connection to tenant; validate permission, expiry/replay window, bounded body and schema; CE-253 atomic dedupe plus domain effect. Identical authorized retry returns recorded receipt; conflicting payload is quarantined or explicit approved revision. No authorization from tenant in body.

## Authorization and lifecycle
Default deny; check organization and effective assignment before disclosure or lookup response, then permission, purpose, capability/contract and exact record scope. 401 unauthenticated/expired; 403 authenticated but forbidden or 404 per approved anti-enumeration policy; no remote calls on denial. Existing Problem envelope retained, status mapping/CSRF code remains review item. Rotate session on authentication/context/privilege change; revoke on logout, disabled account or removed assignment. Enforce server-side idle and absolute expiry, rate limits and audit; candidate idle 30 min/absolute 8 h subject to clinical workflow and security signoff. Do not preserve sensitive drafts in browser storage; authorized recovery of server-side draft is separate. Privileged credential administration and manual reconciliation require separate grants and audit; step-up/MFA policy pending. Clinical downtime care follows SOP; never automatically change JKN to self-pay.

## Compatibility / rollout
S01: keep current auth paths, two synthetic tenant profiles, no live provider. S02–03: approved mapping/coverage and role context. S15: shared delivery and separate service identity. S16: approved service/direction auth profiles, no guessed provider wire details. S19: lifecycle, incident, restore and negative security tests. S20: dual profile + non-JKN pilot. No OpenAPI securitySchemes change, DDL, new operationId or runtime implementation in this PR; proposed versioned compatibility review before broader API freeze. Preserve original 32 baseline operations/46 schemas and 181 reviewed dispositions; do not interpret this decision as closure.

## Acceptance matrix (synthetic; all NOT_RUN)
| ID | Case | Expected |
|---|---|---|
| AUTH-01 | login, session fixation | new session identifier; old session denied |
| AUTH-02 | unsafe browser request missing/invalid CSRF or foreign origin | deny; no write or outbox |
| AUTH-03 | expired/logged-out session | deny; no PHI or state mutation |
| AUTH-04 | spoofed organization, cross-tenant ID | deny without enumeration; audit |
| AUTH-05 | switch tenant, stale token/tab | former context cannot mutate; caches cleared |
| AUTH-06 | remove effective role/assignment | new privileged operations denied |
| AUTH-07 | browser supplies Bearer or provider credential | no fallback/privilege elevation |
| AUTH-08 | non-JKN/disabled capability | no provider dispatch |
| AUTH-09 | worker uses wrong org/environment secret | fail closed; no cross-connection fallback |
| AUTH-10 | provider inbound replays identical event | single domain effect and same receipt |
| AUTH-11 | provider inbound conflicting duplicate | quarantine; no second booking |
| AUTH-12 | stale fence or possible mutation timeout | no false ACK or blind retry |
| AUTH-13 | rotation during in-flight response | decode against pinned version, or reconcile |
| AUTH-14 | logging/error/export | no secret, session/CSRF value or patient identifier in telemetry |
| AUTH-15 | local clinical signing during external outage | clinical path per SOP, separate delivery status |
| AUTH-16 | concurrent context switch and queued delivery | original scope pinned; no cross-tenant rebinding |

Exit: SA/security/FE/BE approve session contract and exact guards, verify current routes and version compatibility, approve provider contract per service/direction, execute negative tests with evidence, review legal/quality requirements and operational SOP. EA-D07, AC-01, IMP-08 remain OPEN pending signoff. Public repository contains design only; no actual patient data, credentials or restricted provider contract.
