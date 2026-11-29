import {
  EnquirySubmissionError,
  sendStoreEnquiry,
  STORE_ENQUIRY_EMAIL,
  STORE_ENQUIRY_PAGE_URL,
} from "../src/lib/storeEnquiry";

// This deliberately requires --send: running checks/builds must never send mail.
if (!process.argv.includes("--send")) {
  console.log(`Recipient: ${STORE_ENQUIRY_EMAIL}`);
  console.log(`Form: ${STORE_ENQUIRY_PAGE_URL}`);
  console.log("To send ONE setup/test enquiry: npm run email:verify -- --send");
  console.log("If activation is required, open the recipient inbox (including spam) and click Activate Form.");
  process.exit(0);
}

const formData = new FormData();
formData.set("name", "ASTRAQ website email verification");
formData.set("email", STORE_ENQUIRY_EMAIL);
formData.set("company", "ASTRAQ");
formData.set("product", "other");
formData.set("message", `Website owner setup/test enquiry sent at ${new Date().toISOString()}. Please confirm that the Store contact form reaches this inbox. This is a test, not a customer purchase request.`);

try {
  // Browsers send Referer automatically. Node needs it explicitly: the AJAX
  // endpoint rejects server requests without it, even when _url is supplied.
  const sendFromWebsite: typeof fetch = (url, options) => {
    const headers = new Headers(options?.headers);
    headers.set("Referer", STORE_ENQUIRY_PAGE_URL);
    headers.set("Origin", new URL(STORE_ENQUIRY_PAGE_URL).origin);
    return fetch(url, { ...options, headers });
  };
  await sendStoreEnquiry({ formData, language: "en", pageUrl: STORE_ENQUIRY_PAGE_URL }, sendFromWebsite);
  console.log(`FormSubmit accepted the test for ${STORE_ENQUIRY_EMAIL}.`);
  console.log("Check the inbox and spam folder to confirm actual receipt. API acceptance alone does not confirm inbox delivery.");
} catch (error) {
  if (error instanceof EnquirySubmissionError && error.code === "activation") {
    console.log(`Activation required. Check ${STORE_ENQUIRY_EMAIL} (including spam) for FormSubmit's Activate Form email.`);
    console.log("Click Activate Form, then run this command once more and confirm the test arrives.");
    process.exitCode = 2;
  } else {
    console.error(`The test was not confirmed (${error instanceof EnquirySubmissionError ? error.code : "network error"}).`);
    console.error(`Submit a test from ${STORE_ENQUIRY_PAGE_URL} and complete any verification shown.`);
    process.exitCode = 1;
  }
}
