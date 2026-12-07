# paymath

Personal-finance calculators: job-offer take-home pay, freelance rate floor, Roth vs Traditional. paymath is a local forwarding client for the hosted MCP service at www.everydaybudd.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`job_offer_worth_it`** — Is this job offer worth it? Required: `current`, `offer`.
- **`freelance_rate_floor`** — Freelance Rate Floor — Calculates the hourly rate a freelancer must bill to match a given salary after self-employment tax and lost benefits. Required: `currentSalary`, `stateCode`, `filingStatus`, `annualBenefitsValue`.
- **`roth_vs_traditional`** — Roth vs Traditional — Compares Roth vs Traditional retirement contributions: the break-even retirement tax rate and which to choose. Required: `currentGrossIncome`, `filingStatus`, `expectedRetirementIncome`.
- **`best_filing_status`** — Married Filing Jointly vs Separately — Compares Married Filing Jointly vs Separately for a couple and says which keeps more, including lost credits. Required: `spouseA`, `spouseB`.
- **`raise_bonus_value`** — Raise / Bonus True Value — Shows how much of a raise or bonus you actually keep after marginal tax and lifestyle inflation. Required: `currentSalary`, `raiseAmount`, `stateCode`, `filingStatus`.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/paymath mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "paymath": {
      "command": "npx",
      "args": ["-y", "@reneturcios/paymath", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/paymath
docker run --rm ghcr.io/cloudcorprecords/paymath job_offer_worth_it '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
paymath job_offer_worth_it '{"current":{},"offer":{}}'
paymath freelance_rate_floor '{"currentSalary":1,"stateCode":"test stateCode","filingStatus":"single","annualBenefitsValue":1}'
paymath --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `PAYMATH_MCP_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://www.everydaybudd.com/api/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so paymath sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `paymath error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The full captured surface is 5 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
