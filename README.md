# devstoolbox.online

devstoolbox.online is a privacy-conscious collection of developer utilities with a Next.js frontend and an ASP.NET Core Web API backend.

## Projects

- `backend` — ASP.NET Core Web API targeting .NET 10, with tests in `backend/tests`
- `frontend` — Next.js 15, React 19, and TypeScript application

The frontend includes JSON formatting, validation, minification, and comparison; code diff and Markdown preview; CSV/JSON conversion; Base64 and URL encoding; JWT inspection; SHA-256, SHA-384, and SHA-512 hashing; and UUID generation.

## Prerequisites

- .NET 10 SDK
- Node.js 20 or newer
- npm

## Run locally

Install frontend dependencies, then run the backend and frontend in separate terminals from the repository root:

```powershell
npm ci --prefix .\frontend
dotnet run --project .\backend --launch-profile http
```

```powershell
npm.cmd run dev --prefix .\frontend
```

Open the frontend URL printed in the terminal (usually `http://localhost:3000`). The backend runs at `http://localhost:5183`; stop both with Ctrl+C. The frontend proxies browser API calls through `/api-proxy`. Copy `frontend/.env.example` to `.env.local` only if you need to change the default local API URL.

## Validation

```powershell
dotnet restore .\backend\Backend.slnx --configfile .\NuGet.Config
dotnet test .\backend\Backend.slnx --no-restore --configuration Release
dotnet build .\backend\Backend.slnx --no-restore --configuration Release
npm.cmd ci --prefix .\frontend
npm.cmd run lint --prefix .\frontend
npm.cmd run build --prefix .\frontend
npm.cmd run test:e2e --prefix .\frontend
```

## API configuration

Local frontend configuration targets the backend HTTP profile:

```text
API_INTERNAL_URL=http://localhost:5183
```

GitHub Actions runs tests, lint, and build checks. Local environment files and generated build artifacts are excluded from Git.

## Notes

JWT decoding is for inspection only. It reads the token header and payload but does not verify the signature, issuer, audience, or expiration.

The API limits request bodies to 1 MiB and applies a fixed-window rate limit per immediate connection IP. The default is 600 requests per minute. It deliberately ignores caller-supplied forwarding headers. Tool inputs, JWTs, secrets, and generated output must not be written to application logs.
