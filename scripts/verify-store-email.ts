import assert from "node:assert/strict";
import { createStoreTrial } from "./allianceTrial";
import { STORE_ENQUIRY_ENDPOINT, STORE_ENQUIRY_EMAIL } from "../src/lib/storeEnquiry";

// Exercise both steps with an in-memory mailbox, including when invoked by older scripts.
if (process.argv.includes("--send")) {
  console.error("Direct test sends are disabled. Use the Contact Us form to verify your own email before submitting.");
  process.exit(1);
}
const run = createStoreTrial();
const send = (body: Record<string, string>) => run(new Request("http://localhost" + STORE_ENQUIRY_ENDPOINT, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
}));
const email = "buyer@example.test";
const issue = await send({ action: "code", email });
const { trial: { code } } = await issue.json();
assert.match(code, /^\d{6}$/);
const enquiry = {
  action: "enquire", name: "Example Buyer", email, code, product: "other",
  message: "Test enquiry", language: "en",
};
const result = await (await send(enquiry)).json();
assert.equal(result.success, true);
assert.equal(result.trial.to, STORE_ENQUIRY_EMAIL);
assert.ok(result.trial.text.includes(email));
assert.equal((await send(enquiry)).status, 422);
console.log("Store trial passed. The verified enquiry reached the simulated inbox and the code cannot be reused. No email was sent.");
