import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { postStore } from "./storeClient";
import { STORE_ENQUIRY_ENDPOINT, storeErrors } from "./storeEnquiry";

const send = vi.fn<typeof fetch>();
const request = { action: "code", email: "buyer@example.test" } as const;
const enquiry = {
  action: "enquire", name: "Buyer", email: request.email, company: "", product: "diesel-truck",
  code: "003456", language: "zh", message: "Is this available?",
} as const;

beforeEach(() => {
  send.mockReset();
  vi.stubGlobal("fetch", send);
});
afterEach(() => vi.unstubAllGlobals());

describe("Store form requests", () => {
  it.each([request, enquiry])("uses only the local API for $action", async data => {
    send.mockResolvedValueOnce(Response.json({ success: true, trial: { code: "123456" } }));
    const preview = vi.fn();
    expect(await postStore(data, preview)).toBeNull();
    expect(send).toHaveBeenCalledTimes(1);
    expect(STORE_ENQUIRY_ENDPOINT).toBe("/api/store");
    expect(send).toHaveBeenCalledWith("/api/store", expect.objectContaining({
      method: "POST", mode: "same-origin", redirect: "error", credentials: "omit",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      signal: expect.any(AbortSignal),
    }));
    expect(preview).not.toHaveBeenCalled();
  });

  it.each(storeErrors)("passes through the %s error without a fallback delivery", async error => {
    send.mockResolvedValueOnce(Response.json({ error }, { status: 400 }));
    expect(await postStore(enquiry)).toBe(error);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it.each([
    [200, '{"success":"true"}'], [200, '{}'], [200, '<html>error</html>'],
    [500, '{"success":true}'], [429, '{"error":"unknown"}'],
  ] as const)("requires explicit acceptance (%i, %s)", async (status, body) => {
    send.mockResolvedValueOnce(new Response(body, { status }));
    expect(await postStore(enquiry)).toBe("delivery");
    expect(send).toHaveBeenCalledTimes(1);
  });

  it.each(["AbortError", "TimeoutError", "NetworkError"])("never retries automatically on %s", async name => {
    send.mockRejectedValueOnce(new DOMException("Request failed", name));
    expect(await postStore(enquiry)).toBe("delivery");
    expect(send).toHaveBeenCalledTimes(1);
  });
});
