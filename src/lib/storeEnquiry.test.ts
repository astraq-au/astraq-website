import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStoreEnquiryPayload, sendStoreEnquiry, STORE_ENQUIRY_ENDPOINT, STORE_ENQUIRY_FORM_ENDPOINT } from "./storeEnquiry";

const fetchMock = vi.fn<typeof fetch>();
const input = () => {
  const formData = new FormData();
  formData.set("name", "  Buyer Test  ");
  formData.set("email", "buyer@example.test");
  formData.set("company", "Example Test Company");
  formData.set("product", "diesel-truck");
  formData.set("message", "  Please contact me about an AT01D.  ");
  return { formData, language: "zh", pageUrl: "https://astraq.com.au/store" };
};

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: "true" }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("store enquiries", () => {
  it("uses the same readable enquiry and reply-to for alternative browser submissions", () => {
    expect(STORE_ENQUIRY_FORM_ENDPOINT).toBe("https://formsubmit.co/contact@astraq.com.au");
    expect(createStoreEnquiryPayload(input())).toMatchObject({
      name: "Buyer Test",
      product: "Diesel Truck",
      _replyto: "buyer@example.test",
      _subject: "ASTRAQ | buyer@example.test | Buyer Test | Diesel Truck",
      _url: "https://astraq.com.au/store",
    });
  });

  it("sends all form fields to the fixed contact address, with reply-to and no browser credentials", async () => {
    await sendStoreEnquiry(input());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [endpoint, request] = fetchMock.mock.calls[0];
    expect(endpoint).toBe(STORE_ENQUIRY_ENDPOINT);
    expect(endpoint).toBe("https://formsubmit.co/ajax/contact@astraq.com.au");
    expect(request?.method).toBe("POST");
    expect(request?.credentials).toBe("omit");
    expect(JSON.parse(String(request?.body))).toEqual({
      name: "Buyer Test",
      email: "buyer@example.test",
      company: "Example Test Company",
      product: "Diesel Truck",
      message: "Please contact me about an AT01D.",
      language: "Chinese",
      _subject: "ASTRAQ | buyer@example.test | Buyer Test | Diesel Truck",
      _replyto: "buyer@example.test",
      _template: "table",
      _url: "https://astraq.com.au/store",
      _honey: "",
    });
  });

  it("allows an empty optional company and passes the spam honeypot to the provider", async () => {
    const data = input();
    data.formData.set("company", "");
    data.formData.set("_honey", "bot-filled");
    await sendStoreEnquiry(data);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.company).toBe("");
    expect(body._honey).toBe("bot-filled");
    expect(body).not.toHaveProperty("_captcha");
  });

  it.each([true, "true"])("accepts an explicit success response: %s", async success => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success }), { status: 200 }));
    await expect(sendStoreEnquiry(input())).resolves.toBeUndefined();
  });

  it.each([false, "false", undefined, 1])("does not report success for an unaccepted response: %s", async success => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success }), { status: 200 }));
    await expect(sendStoreEnquiry(input())).rejects.toMatchObject({ code: "delivery" });
  });

  it.each([false, "false", true, "true"])("preserves an activation failure even with success=%s", async success => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({
      success,
      message: "This form needs Activation. We've sent you an email containing an 'Activate Form' link.",
    }), { status: 200 }));
    await expect(sendStoreEnquiry(input())).rejects.toMatchObject({ code: "activation" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("recognizes a verification requirement so the browser form can handle it", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({
      success: "false",
      message: "Please complete the reCAPTCHA verification.",
    }), { status: 200 }));
    await expect(sendStoreEnquiry(input())).rejects.toMatchObject({ code: "verification" });
  });

  it.each([
    ["name", "   "],
    ["message", "\n  "],
    ["email", "not-an-email"],
    ["email", "buyer@example.test\r\nBcc: other@example.test"],
    ["product", "unknown"],
    ["product", "constructor"],
    ["product", "__proto__"],
    ["name", "a".repeat(121)],
    ["company", "a".repeat(161)],
    ["message", "a".repeat(5001)],
  ])("rejects invalid %s without making a request", async (field, value) => {
    const data = input();
    data.formData.set(field, value);
    await expect(sendStoreEnquiry(data)).rejects.toMatchObject({ code: "validation" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([400, 429, 500, 502])("handles HTTP %s without reporting success or retrying", async status => {
    fetchMock.mockResolvedValue(new Response("Service unavailable", { status }));
    await expect(sendStoreEnquiry(input())).rejects.toMatchObject({ code: "delivery" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("treats an HTML challenge page as a failure rather than a sent email", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Verification required</html>", { status: 200 }));
    await expect(sendStoreEnquiry(input())).rejects.toMatchObject({ code: "delivery" });
  });

  it("handles a network failure without retrying", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(sendStoreEnquiry(input())).rejects.toMatchObject({ code: "delivery" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("times out a stalled submission and clears its timer", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    }));
    const result = expect(sendStoreEnquiry(input())).rejects.toMatchObject({ code: "timeout" });
    await vi.advanceTimersByTimeAsync(20_000);
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});
