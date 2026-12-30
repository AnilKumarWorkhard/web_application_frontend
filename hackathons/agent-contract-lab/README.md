# Agent Contract Lab

A browser-native contract testing workbench for the Open Agentic Web. It helps developers validate typed handoff payloads and inspect privacy boundaries before connecting independent agent networks.

## What it does

- Publishes an agent manifest and generated portable network definition.
- Runs the official Open Agentic Web browser runtime with a two-agent network: a visitor-facing guide and a specialist schema auditor.
- Validates required fields, data types, real calendar dates, positive integer constraints, string arrays and unexpected properties.
- Demonstrates valid requests, schema drift and private-context leakage.
- Enforces a deny-by-default private-context policy.
- Supports an optional, consent-gated connection to the independent Agent Atlas peer.
- Uses bring-your-own-key inference; the site does not collect or host model credentials.

## Reusable validator

The contract checks are separated into `contract-validator.js` so other browser projects can reuse the same deterministic validation logic without loading the UI or agent runtime.

Run the regression suite with Node.js 22+:

```bash
node --test hackathons/agent-contract-lab/tests/*.test.js
```

The test suite covers valid payloads, private-context rejection, schema drift, unknown fields, impossible dates, leap years, invalid JSON and malformed values.

## Local run

Use Node.js 22+ and the official upstream repository:

1. Clone https://github.com/cognizant-ai-labs/agentic-web
2. Copy `skills/agentify-website/runtime` into this folder as `runtime`.
3. Run the upstream `build_network.mjs` script on `contract_lab.hocon` with `agent-manifest.json`.
4. Serve this folder with the upstream `serve_site.mjs` script.

The GitHub Actions workflow runs the validator tests, builds the portable network and deploys the site to GitHub Pages.

## Limitations

The workbench implements a documented JSON Schema subset, not the complete standard. Peer calls require visitor consent and peer CORS support. A local contract pass is not a security certification or proof that a remote agent is trustworthy.

## License

MIT
