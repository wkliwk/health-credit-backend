# Health Credit Backend

Backend API for Health Credit, a private health-document sharing service. Users upload documents that their client has already encrypted, then create expiring share links (with an optional view limit) to give someone else access. The API also stores simple bloodwork entries (marker, value, unit, date).

Stack: Node.js 20, Express 5, TypeScript, MongoDB (Mongoose), S3-compatible object storage, JWT auth.

## No real health data in this repo

This repository is public. Do not commit real health data, real documents, real lab results, personal information, or secrets anywhere in it, including tests, fixtures, seed scripts, issues, and pull requests. Use obviously fake values (for example `test-marker`, `user@example.com`). The test suite uses an in-memory MongoDB and mocked storage, so it needs no real data.

## Local setup

Requirements: Node.js 20, and either Docker or a local MongoDB plus an S3-compatible store.

### Option A: Docker Compose

```bash
docker compose --profile dev up --build
```

This starts MongoDB 7, MinIO (ports 9000 and 9001), creates the local bucket, and runs the backend with source mounted for live reload. The host port defaults to 3002 (`PORT` overrides it). The compose file contains local-only development credentials for MinIO and a placeholder JWT secret; never reuse them anywhere real.

### Option B: Node directly

```bash
cp .env.example .env   # then fill in your own local values
npm install
npm run dev
```

The server listens on `PORT` (default 3001). Health check: `GET /api/health`.

## Environment variables

Names are taken from `.env.example`. Set values in your own environment; never commit them.

| Name | Purpose |
|------|---------|
| `NODE_ENV` | Runtime mode (`development`, `test`, `production`) |
| `PORT` | HTTP port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign auth tokens |
| `S3_ENDPOINT` | S3-compatible storage endpoint |
| `S3_ACCESS_KEY_ID` | Storage access key ID |
| `S3_SECRET_ACCESS_KEY` | Storage secret access key |
| `S3_BUCKET` | Bucket for encrypted blobs |
| `S3_REGION` | Storage region |
| `CORS_ORIGIN` | Listed in `.env.example`; UNVERIFIED whether the code reads it (see below) |

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Dev server with reload (`ts-node-dev`) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |
| `npm test` | Jest + Supertest suite (in-memory MongoDB) |
| `npm run lint` | ESLint on `src/` |
| `npm run format` | Prettier on `src/` |

## API overview

All routes are under `/api`:

- `GET /health`: liveness and database status
- `/auth`: `POST /register`, `POST /login`, `GET /me`
- `/documents`: upload, list, get, delete (authenticated)
- `/shares`: create, list, revoke (authenticated); `GET /:token` and `GET /:token/documents/:docId` are public, token-based
- `/bloodwork`: `POST /`, `GET /` (authenticated)

## Deploy

The service builds from the `Dockerfile` and is configured for Railway in `railway.toml` (health check at `/api/health`). `.github/workflows/deploy.yml` deploys on push to `main` using a `RAILWAY_TOKEN` repository secret. Changes go through pull requests; do not deploy from a local machine.

## Security model

What the code does as of this writing:

- Document blobs are expected to arrive already encrypted by the client; the upload endpoint stores the file as given plus client-supplied `salt` and `iv`. The server has no decryption code, so it cannot read document contents. That the client actually encrypts is UNVERIFIED from this repo, since no client is here.
- Passwords are hashed with bcrypt (cost 12). Auth tokens are JWTs that expire after 7 days.
- Login and register are rate limited (5 attempts per 15 minutes per client, outside tests).
- Share links expire at a set time, can be limited by view count, and can be revoked by the owner. A share view audit trail is UNVERIFIED on `main` (it is in a separate open PR).
- `helmet` sets standard security headers.
- Bloodwork entries (marker, value, unit, date) are stored as plain fields in MongoDB, not client-encrypted. Treat them as sensitive.

Known gaps being tracked in issues and PRs, so check them before relying on this: the JWT secret has a development fallback when `JWT_SECRET` is unset, CORS is open by default, and the JSON body limit is 50 MB. Do not run with these defaults in production. Other aspects (storage bucket access policy, backups, logging, transport security at the host) are UNVERIFIED because they are not defined in this repo.

To report a vulnerability, do not open a public issue with exploit details; contact the maintainer privately through GitHub.

## License

No license has been chosen yet. Until one is added, all rights are reserved by default, and `package.json` currently says `ISC` (UNVERIFIED as the intended choice).
