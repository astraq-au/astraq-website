import { useState } from "react";
import { photoSlots } from "../lib/alliance";

// Loaded only by the local trial. Use the same inputs and file preparation as a manual submission.
async function fillExample(form: HTMLFormElement) {
  const samples = {
    business: "Example Truck Service", abn: "12 345 678 901", contact: "Alex Sample", phone: "02 5550 0100",
    state: "NSW", address: "1 Example Street, Sydney NSW 2000", gst: "GST registered",
    repairs: "both", truckBrands: "ASTRAQ", partsBrands: "Example Parts",
    charging: "yes", electrician: "no", email: "workshop-" + crypto.randomUUID().slice(0, 8) + "@example.test",
  };
  for (const [key, value] of Object.entries(samples)) {
    const input = form.elements.namedItem(key);
    if ((input instanceof HTMLInputElement || input instanceof HTMLSelectElement) && !input.value) {
      input.value = value;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  // Allow React to show the applicable document fields after the selection changes.
  await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  const urls = new Map<string, Promise<Blob>>();
  function sample(url: string) {
    if (!urls.has(url)) urls.set(url, fetch(url).then(response => {
      if (!response.ok) throw new Error("Missing example file");
      return response.blob();
    }));
    return urls.get(url)!;
  }
  const inputs = Array.from(form.querySelectorAll<HTMLInputElement>('input[type="file"]'));
  await Promise.all(inputs.map(async input => {
    if (!input.required || input.disabled || input.files?.length) return;
    const url = photoSlots.some(slot => slot === input.dataset.slot)
      ? "/images/alliance/workshop.webp"
      : "/specifications/AT01D-specification.pdf";
    const blob = await sample(url);
    if (input.files?.length || !input.isConnected) return;
    const files = new DataTransfer();
    files.items.add(new File([blob], url.split("/").pop()!, { type: blob.type }));
    input.files = files.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }));
  form.querySelector(".partner-verify")?.scrollIntoView({ block: "center" });
}

export function TrialNotice({ zh, busy }: { zh: boolean; busy: boolean }) {
  const [filling, setFilling] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div className="mb-6 border-s-4 border-sky-700 bg-sky-50 p-4 text-sm leading-relaxed text-slate-800">
      <strong>{zh ? "本地试填" : "Local test"}</strong>
      <p>{zh ? "验证码在本页显示，申请仅供预览，不发送邮件。请使用示例资料。" :
        "Codes appear here. Applications are previewed locally. No email is sent. Use sample data only."}</p>
      <button type="button" data-trial-fill disabled={busy || filling}
        className="mt-2 font-semibold text-sky-800 underline underline-offset-4"
        onClick={async event => {
          setError(false);
          setFilling(true);
          try {
            await fillExample(event.currentTarget.form!);
          } catch {
            setError(true);
          } finally {
            setFilling(false);
          }
        }}>
        {zh ? "一键填入示例资料和附件" : "Fill sample details and files"}
      </button>
      {error && <p role="alert">{zh ? "示例加载失败，请重新尝试。" : "Could not load sample files. Try again."}</p>}
    </div>
  );
}
