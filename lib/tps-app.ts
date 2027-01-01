import "server-only";

import type { SavedSignup } from "@/lib/sheets";
import type { WaitlistSignupInput } from "@/lib/waitlist-schema";
import { toZohoPayload } from "@/lib/zoho";

const REQUEST_TIMEOUT_MS = 5_000;

// Fixed strings only: an error message or response body could carry the key or
// the signup's own details into the logs.
async function attempt(
  url: string,
  key: string,
  input: WaitlistSignupInput,
  saved: SavedSignup,
): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-tps-key": key },
      // The TPS app takes the same JSON as Zoho.
      body: JSON.stringify(toZohoPayload(input, saved)),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) return `http_${response.status}`;

    const body = (await response.json().catch(() => null)) as { ok?: unknown } | null;
    return body?.ok === true ? null : "unclear_response";
  } catch (error) {
    if (!(error instanceof Error)) return "network";
    if (error.name === "TimeoutError") return "timeout";
    // The name and system code only, never the message: an invalid header
    // error quotes the key.
    const code = (error.cause as { code?: unknown } | undefined)?.code;
    return `network:${error.name}:${typeof code === "string" ? code : "none"}`;
  }
}

// Never throws, so the TPS app cannot turn a saved signup into a failure.
// Skipped unless both variables are set.
export async function syncToTpsApp(
  input: WaitlistSignupInput,
  saved: SavedSignup,
): Promise<void> {
  const url = process.env.TPS_APP_WAITLIST_URL?.trim();
  const key = process.env.TPS_APP_WAITLIST_KEY?.trim();
  if (!url || !key) return;

  const reason = await attempt(url, key, input, saved);
  if (reason === null) return;

  console.error(
    "WAITLIST_TPS_APP_UNSYNCED",
    JSON.stringify({ reason, signup_id: saved.signup_id }),
  );
}
