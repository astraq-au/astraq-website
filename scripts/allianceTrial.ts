// This test double is mounted by the loopback-only Vite trial, never the Vercel API.
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { processAlliance } from "../server/alliance";
import { processStore } from "../server/store";
import { ServiceError, type AllianceServices } from "../server/allianceServices";
import { createUploadStore } from "../server/allianceUploads";
import { RESEND_SECONDS } from "../src/lib/alliance";

const ttl = 10 * 60_000;
type TrialMailService = Pick<AllianceServices, "issue" | "verify" | "consume" | "mail">;
type TrialPreview = { code: string } | { to: string; text: string; files?: string[] };

export function createStoreTrial() {
  return createMailTrial(processStore);
}

export function createAllianceTrial() {
  const parts = new Map<string, { upload: string; value: string }>();

  // Only the storage of encrypted chunks is simulated. Reassembly, format
  // checks and the resulting application email are built by the normal handler.
  const uploads = createUploadStore(async (_script, [key], upload, value) => {
    if (value !== undefined) {
      const part = { upload, value };
      parts.set(key, part);
      setTimeout(() => {
        if (parts.get(key) === part) parts.delete(key);
      }, ttl).unref();
      return 1;
    }
    const part = parts.get(key);
    if (part?.upload !== upload) return null;
    parts.delete(key);
    return part.value;
  }, randomBytes(32).toString("hex"));

  return createMailTrial((request, getService) =>
    processAlliance(request, () => ({ ...getService(), uploads }))
  );
}

function createMailTrial(
  run: (request: Request, getService: () => TrialMailService) => Promise<Response>,
) {
  // Each route owns its codes, throttling and attempts, even for the same email.
  const sessions = new Map<string, { id: string; code: string; attempts: number; issued: number }>();
  return async (request: Request) => {
    // Request-scoped preview. No mailbox, file logs or outgoing network calls.
    let preview: TrialPreview | undefined;
    const response = await run(request, () => ({
      async issue(email, _ip, notify) {
        const now = Date.now();
        const existing = sessions.get(email);
        if (existing && now - existing.issued < RESEND_SECONDS * 1000) throw new ServiceError("rateLimit");
        const code = String(randomInt(1_000_000)).padStart(6, "0");
        const session = { id: randomUUID(), code, attempts: 0, issued: now };
        sessions.set(email, session);
        setTimeout(() => {
          if (sessions.get(email) === session) sessions.delete(email);
        }, ttl).unref();
        await notify(code);
        preview = { code };
      },
      async verify(email, code) {
        const session = sessions.get(email);
        if (!session || Date.now() - session.issued >= ttl) throw new ServiceError("invalidCode");
        if (session.code !== code) {
          if (++session.attempts >= 5) sessions.delete(email);
          throw new ServiceError("invalidCode");
        }
        return session.id;
      },
      async consume(email, id) {
        if (sessions.get(email)?.id !== id) throw new ServiceError("invalidCode");
        sessions.delete(email);
      },
      async mail(message) {
        if (message.attachments) {
          preview = { to: message.to, text: message.text, files: message.attachments.map(file => file.filename) };
        } else if (message.reply_to) {
          preview = { to: message.to, text: message.text };
        }
      },
    }));
    if (!response.ok || !preview) return response;
    return Response.json({ success: true, trial: preview }, { headers: { "Cache-Control": "no-store" } });
  };
}
