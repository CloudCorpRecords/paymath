/**
 * paymath core: a forwarding client for the hosted
 * MCP server at https://www.everydaybudd.com/api/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://www.everydaybudd.com/api/mcp
 * and may be replaced with the PAYMATH_MCP_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `paymath error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://www.everydaybudd.com/api/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/everydaybudd-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "description": "Is this job offer worth it? — Compares two jobs on real take-home pay after federal, state, FICA, 401(k) and commute, and says which wins and by how much. Returns a one-line verdict plus a link to the full interactive page with the numbers pre-filled. Accepts only numbers and enums.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "current": {
          "type": "object",
          "properties": {
            "annualSalary": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            },
            "stateCode": {
              "description": "Two-letter US state code, e.g. CA, TX, NY.",
              "type": "string",
              "pattern": "^[A-Za-z]{2}$"
            },
            "filingStatus": {
              "description": "One of: single, married_joint, married_separate, head_of_household.",
              "type": "string",
              "enum": [
                "single",
                "married_joint",
                "married_separate",
                "head_of_household"
              ]
            },
            "payFrequency": {
              "description": "One of: weekly, biweekly, semi_monthly, monthly, annual.",
              "type": "string",
              "enum": [
                "weekly",
                "biweekly",
                "semi_monthly",
                "monthly",
                "annual"
              ]
            },
            "retirementContributionPercent": {
              "description": "Percentage from 0 to 100.",
              "type": "number",
              "minimum": 0,
              "maximum": 100
            },
            "label": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "string",
              "maxLength": 80
            },
            "commute": {
              "type": "object",
              "properties": {
                "oneWayDistanceMiles": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "oneWayTimeMinutes": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "gasPrice": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "mpg": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 1
                }
              }
            }
          },
          "required": [
            "annualSalary"
          ],
          "description": "The current argument for job_offer_worth_it. Type: object."
        },
        "offer": {
          "type": "object",
          "properties": {
            "annualSalary": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            },
            "stateCode": {
              "description": "Two-letter US state code, e.g. CA, TX, NY.",
              "type": "string",
              "pattern": "^[A-Za-z]{2}$"
            },
            "filingStatus": {
              "description": "One of: single, married_joint, married_separate, head_of_household.",
              "type": "string",
              "enum": [
                "single",
                "married_joint",
                "married_separate",
                "head_of_household"
              ]
            },
            "payFrequency": {
              "description": "One of: weekly, biweekly, semi_monthly, monthly, annual.",
              "type": "string",
              "enum": [
                "weekly",
                "biweekly",
                "semi_monthly",
                "monthly",
                "annual"
              ]
            },
            "retirementContributionPercent": {
              "description": "Percentage from 0 to 100.",
              "type": "number",
              "minimum": 0,
              "maximum": 100
            },
            "label": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "string",
              "maxLength": 80
            },
            "commute": {
              "type": "object",
              "properties": {
                "oneWayDistanceMiles": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "oneWayTimeMinutes": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "gasPrice": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "mpg": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 1
                }
              }
            }
          },
          "required": [
            "annualSalary"
          ],
          "description": "The offer argument for job_offer_worth_it. Type: object."
        },
        "options": {
          "type": "object",
          "properties": {
            "weights": {
              "type": "object",
              "properties": {
                "netAfterCommute": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "annualCommuteCost": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "effectiveTaxRate": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                },
                "commuteHours": {
                  "description": "A non-negative number (US dollars unless the field name says otherwise).",
                  "type": "number",
                  "minimum": 0
                }
              }
            },
            "materialityAbsFloor": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            },
            "materialityPctOfNet": {
              "description": "Decimal fraction, e.g. 0.07 for 7%. Must be between 0 and 1 (do not pass a whole-number percent).",
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "year": {
              "description": "Tax year, e.g. 2026. Omit to use the current tax year.",
              "type": "integer",
              "minimum": 2000,
              "maximum": 2100
            }
          },
          "description": "The options argument for job_offer_worth_it. Type: object."
        }
      },
      "required": [
        "current",
        "offer"
      ]
    },
    "name": "job_offer_worth_it",
    "title": "Is this job offer worth it?"
  },
  {
    "description": "Freelance Rate Floor — Calculates the hourly rate a freelancer must bill to match a given salary after self-employment tax and lost benefits. Returns a one-line verdict plus a link to the full interactive page with the numbers pre-filled. Accepts only numbers and enums.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "currentSalary": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "stateCode": {
          "description": "Two-letter US state code, e.g. CA, TX, NY.",
          "type": "string",
          "pattern": "^[A-Za-z]{2}$"
        },
        "filingStatus": {
          "description": "One of: single, married_joint, married_separate, head_of_household.",
          "type": "string",
          "enum": [
            "single",
            "married_joint",
            "married_separate",
            "head_of_household"
          ]
        },
        "annualBenefitsValue": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "billableHoursPerYear": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "year": {
          "description": "Tax year, e.g. 2026. Omit to use the current tax year.",
          "type": "integer",
          "minimum": 2000,
          "maximum": 2100
        }
      },
      "required": [
        "currentSalary",
        "stateCode",
        "filingStatus",
        "annualBenefitsValue"
      ]
    },
    "name": "freelance_rate_floor",
    "title": "Freelance Rate Floor"
  },
  {
    "description": "Roth vs Traditional — Compares Roth vs Traditional retirement contributions: the break-even retirement tax rate and which to choose. Returns a one-line verdict plus a link to the full interactive page with the numbers pre-filled. Accepts only numbers and enums.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "currentGrossIncome": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "filingStatus": {
          "description": "One of: single, married_joint, married_separate, head_of_household.",
          "type": "string",
          "enum": [
            "single",
            "married_joint",
            "married_separate",
            "head_of_household"
          ]
        },
        "expectedRetirementIncome": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "afterTaxContribution": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "yearsToGrow": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "annualReturnRate": {
          "description": "Decimal fraction, e.g. 0.07 for 7%. Must be between 0 and 1 (do not pass a whole-number percent).",
          "type": "number",
          "minimum": 0,
          "maximum": 1
        },
        "accountType": {
          "description": "One of: 401k, ira.",
          "type": "string",
          "enum": [
            "401k",
            "ira"
          ]
        },
        "age": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "integer",
          "minimum": 0,
          "maximum": 120
        },
        "year": {
          "description": "Tax year, e.g. 2026. Omit to use the current tax year.",
          "type": "integer",
          "minimum": 2000,
          "maximum": 2100
        }
      },
      "required": [
        "currentGrossIncome",
        "filingStatus",
        "expectedRetirementIncome"
      ]
    },
    "name": "roth_vs_traditional",
    "title": "Roth vs Traditional"
  },
  {
    "description": "Married Filing Jointly vs Separately — Compares Married Filing Jointly vs Separately for a couple and says which keeps more, including lost credits. Returns a one-line verdict plus a link to the full interactive page with the numbers pre-filled. Accepts only numbers and enums.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "spouseA": {
          "type": "object",
          "properties": {
            "income": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            },
            "retirementContributions": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            },
            "itemizedDeductions": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            }
          },
          "required": [
            "income"
          ],
          "description": "The spouseA argument for best_filing_status. Type: object."
        },
        "spouseB": {
          "type": "object",
          "properties": {
            "income": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            },
            "retirementContributions": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            },
            "itemizedDeductions": {
              "description": "A non-negative number (US dollars unless the field name says otherwise).",
              "type": "number",
              "minimum": 0
            }
          },
          "required": [
            "income"
          ],
          "description": "The spouseB argument for best_filing_status. Type: object."
        },
        "qualifyingChildren": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "otherDependents": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "investmentIncome": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "hasChildcareExpenses": {
          "description": "true or false.",
          "type": "boolean"
        },
        "year": {
          "description": "Tax year, e.g. 2026. Omit to use the current tax year.",
          "type": "integer",
          "minimum": 2000,
          "maximum": 2100
        }
      },
      "required": [
        "spouseA",
        "spouseB"
      ]
    },
    "name": "best_filing_status",
    "title": "Married Filing Jointly vs Separately"
  },
  {
    "description": "Raise / Bonus True Value — Shows how much of a raise or bonus you actually keep after marginal tax and lifestyle inflation. Returns a one-line verdict plus a link to the full interactive page with the numbers pre-filled. Accepts only numbers and enums.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "currentSalary": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "raiseAmount": {
          "description": "A non-negative number (US dollars unless the field name says otherwise).",
          "type": "number",
          "minimum": 0
        },
        "stateCode": {
          "description": "Two-letter US state code, e.g. CA, TX, NY.",
          "type": "string",
          "pattern": "^[A-Za-z]{2}$"
        },
        "filingStatus": {
          "description": "One of: single, married_joint, married_separate, head_of_household.",
          "type": "string",
          "enum": [
            "single",
            "married_joint",
            "married_separate",
            "head_of_household"
          ]
        },
        "lifestyleInflationPercent": {
          "description": "Percentage from 0 to 100.",
          "type": "number",
          "minimum": 0,
          "maximum": 100
        },
        "annualInflationPercent": {
          "description": "Percentage from 0 to 100.",
          "type": "number",
          "minimum": 0,
          "maximum": 100
        },
        "kind": {
          "description": "One of: raise, bonus.",
          "type": "string",
          "enum": [
            "raise",
            "bonus"
          ]
        },
        "year": {
          "description": "Tax year, e.g. 2026. Omit to use the current tax year.",
          "type": "integer",
          "minimum": 2000,
          "maximum": 2100
        }
      },
      "required": [
        "currentSalary",
        "raiseAmount",
        "stateCode",
        "filingStatus"
      ]
    },
    "name": "raise_bonus_value",
    "title": "Raise / Bonus True Value"
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `paymath error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class PaymathClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).PAYMATH_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "paymath", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: args ?? {} },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): PaymathClient {
  return new PaymathClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new PaymathClient(deps).callTool(name, args);
}
