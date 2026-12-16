# AGENTS.md

## Goal
Build a working, coherent OpenAI Build Week project that turns a learning theme into an interactive cause-and-effect simulation.

## Working rules
- The approved project name is WhyMorph. Keep it consistent across the product and documentation.
- Keep the volcano and weather experiments usable offline.
- Use TypeScript.
- Verify current official OpenAI and Codex Sites documentation before choosing API syntax or deployment structure.
- Never expose secrets to client code, logs, Git, README, or screenshots.
- Never use eval or execute AI-generated code.
- Use a safe declarative rule format.
- Record important work in BUILD_LOG.md.
- Update PLANS.md when scope changes.
- Run typecheck, tests, lint, build, and the offline demo build before declaring completion.
- Explain major files and decisions in clear Japanese.

## Priority
1. Working simulation
2. Meaningful, configurable scenario generation
3. Security
4. Deployment
5. Documentation
6. Visual polish
7. Extra scenarios

## Done means
- The volcano scenario works end to end.
- Generated scenarios are validated before use. Both built-in labs work without credentials.
- The API key remains server-side.
- The public demo works in a private browser window.
- Build and type checks pass.
- README and BUILD_LOG are accurate.
