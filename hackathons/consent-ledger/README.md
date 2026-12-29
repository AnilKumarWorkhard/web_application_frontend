# Consent Ledger

A privacy-first consent control prototype for scoped, time-limited and revocable access to personal data.

**Hackathon:** BeyondTomorrow Summit — Cybersecurity / Privacy & Data Protection.

## Run
Use Python 3: `python -m http.server 4173`, then open http://localhost:4173/hackathons/consent-ledger/.

## Demo
1. Review the pending LendWise Finance request (unverified, broad financial scope, long duration) and deny it.
2. Approve the limited CareBridge Clinic request.
3. Revoke the resulting permission.
4. Inspect and export the audit trail.

## Honest scope
This is a front-end proof of concept using fictional data and browser localStorage. It does not connect to real banks, clinics, identity providers, or production records. The risk score is an explainable demo heuristic, not a certified security assessment. Revocation updates local demo state only.

## Next production steps
Authenticated identities, verified organization credentials, server-side policy enforcement, short-lived signed tokens, provider-side revocation, encrypted storage, tamper-evident audit logs, threat modelling and independent security review.

## License
MIT.
