# @ryandingle/contracts

Shared **Zod schemas, DTO types, permission codes and API contracts** for the
HRIS platform. Consumed by `hris-api`, `hris-web` and `hris-kiosk`.

This is a standalone repository; it is published to **GitHub Packages** as
`@ryandingle/contracts` so the other applications can depend on it by version.

## Consume

```bash
export NODE_AUTH_TOKEN=$(gh auth token)   # requires read:packages
npm install @ryandingle/contracts
```

```ts
import { loginRequestSchema, PERMISSIONS } from '@ryandingle/contracts';
```

## Develop

```bash
npm install
npm run build       # tsc -> dist/
npm run typecheck
```

## Release

1. Bump `version` in `package.json`.
2. Commit and push a matching tag: `git tag v0.1.1 && git push origin v0.1.1`.
3. The `Publish` workflow builds and publishes the package.

GitHub Packages rejects republishing an existing version, so always bump first.

## Notes

- `main`/`types` point at `dist/`; `dist/` is git-ignored and rebuilt by consumers
  from the published tarball.
- No runtime dependencies other than `zod`.
