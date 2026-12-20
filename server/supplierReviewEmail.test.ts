import { describe, expect, it } from "vitest";
import { supplierReviewEmail } from "./supplierReviewEmail";

describe("Supplier review notifications", () => {
  const portal = "https://www.astraq.com.au/supplier-registration?login=supplier";

  it.each([
    ["approved", "Application approved", "查看申请"],
    ["returned", "Changes requested", "查看修改要求"],
    ["rejected", "Application unsuccessful", "查看审核意见"],
  ] as const)("includes the %s result and the same sign-in link in both formats", (decision, title, action) => {
    const { subject, html, text } = supplierReviewEmail(decision);
    expect(subject).toContain("ASTRAQ");
    expect(subject).not.toMatch(/approved|unsuccessful|changes requested|通过|退回/i);
    for (const version of [html, text]) {
      expect(version).toContain(title);
      expect(version).toContain(action);
      expect(version).toContain("contact@astraq.com.au");
      expect(version.split(portal)).toHaveLength(2);
    }
    expect(html).toContain('href="' + portal + '"');
    expect(html).not.toMatch(/<(script|form|iframe)\b/i);
    const logos = html.match(/<img\b[^>]*>/gi);
    expect(logos).toHaveLength(1);
    expect(logos![0]).toContain('src="https://www.astraq.com.au/astraq-logo.png"');
    expect(logos![0]).toContain('alt="ASTRAQ"');
    expect(html).toContain('href="mailto:contact@astraq.com.au"');
    for (const version of [html.replace(/<[^>]+>/g, ""), text]) {
      expect(version).toContain("ASTRAQ Procurement Team");
      expect(version).toContain("采购团队");
    }
    expect(text).not.toMatch(/<[^>]+>/);
    expect(text.includes("重新提交")).toBe(decision === "returned");
  });
});
