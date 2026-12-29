# Agent Contract Lab

A browser-native contract testing workbench for the Open Agentic Web. It helps developers validate typed handoff payloads and inspect privacy boundaries before connecting independent agent networks.

## Implemented
- Public agent manifest and generated portable network definition.
- Official browser runtime from the Cognizant AI Labs agentify-website skill.
- Two-agent network: visitor-facing guide and schema auditor.
- Local contract catalog and payload validation tools.
- Valid, private-context leak, and schema-drift scenarios.
- Deny-by-default private-context policy.
- Consent-gated optional peer connection to Agent Atlas.
- BYOK inference; this site does not collect or host model keys.

## Local run
Use Node.js 22+ and the official upstream repository:
1. Clone https://github.com/cognizant-ai-labs/agentic-web
2. Copy skills/agentify-website/runtime into this folder as runtime.
3. Run the upstream build_network.mjs script on contract_lab.hocon with agent-manifest.json.
4. Serve this folder with the upstream serve_site.mjs script.

## Limitations
The workbench implements a documented JSON Schema subset, not the complete standard. Peer calls require visitor consent and peer CORS support. A local contract pass is not a security certification.

## License
MIT
