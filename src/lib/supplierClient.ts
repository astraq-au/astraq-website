import { SUPPLIER_API } from "./supplierWorkspace";
import { supplierAuthCopy } from "../i18n/supplierAuth";
export { WORKSPACE_PATH } from "./supplierWorkspace";

const messages = {
  adminDuplicate: ["此邮箱已关联账号。请查阅管理员名单，或使用未注册为供应商的工作邮箱。", "This email is already in use. Check the admin list or use a work email that is not registered to a supplier."],
  invalid: ["请核对所填内容后重试。", "Please check the details you entered."],
  invalidCode: ["验证码无效或已过期，请重新获取。", "Invalid or expired code. Request a new code."],
  credentials: ["请检查邮箱和密码，或使用忘记密码功能。", "Check your email and password or reset your password."],
  weakPassword: [supplierAuthCopy.zh.passwordHint, supplierAuthCopy.en.passwordHint],
  rateLimit: ["操作过于频繁，请稍后重试。", "Too many attempts. Please try again later."],
  duplicate: ["该邮箱无法重复注册，请登录或重设密码。", "This email cannot be registered again. Sign in or reset your password."],
  unavailable: ["服务暂时不可用，请稍后重试。", "Service unavailable. Please try again later."],
  unauthorised: ["登录已过期，请重新登录。", "Your session has expired. Please sign in again."],
  forbidden: ["当前账号没有此操作权限。", "Your account does not have access to this action."],
  conflict: ["资料已更新，请刷新页面核对最新版本。", "This record has changed. Refresh to check the latest version."],
  incomplete: ["请补齐必填项和资质附件。", "Complete the required fields and attachments."],
  file: ["请检查文件格式和内容。每份文件不超过 10 MB，Office 文档不能加密或含宏。", "Check the file type and contents. Use files up to 10 MB and unencrypted, macro-free Office documents."],
  capacity: ["附件空间已满，请联系 ASTRAQ。", "Attachment storage is full. Please contact ASTRAQ."],
  notice: ["注册须知已更新，请重新阅读并同意。", "Read and accept the updated registration notice."],
};

export function supplierError(error: unknown, locale: "zh" | "en") {
  const key = error instanceof Error && Object.hasOwn(messages, error.message)
    ? error.message as keyof typeof messages : "unavailable";
  return messages[key][locale === "zh" ? 0 : 1];
}

export async function supplierRequest<T = object>(action: string, data: object = {}): Promise<T> {
  const response = await fetch(SUPPLIER_API, {
    method: "POST", credentials: "same-origin", redirect: "error", cache: "no-store",
    headers: { "Content-Type": "application/json", "X-ASTRAQ-Portal": "1" },
    body: JSON.stringify({ ...data, action }),
    signal: AbortSignal.timeout(45000),
  });
  const body = await response.json();
  if (!response.ok || !body || body.error) throw new Error(body?.error || "unavailable");
  return body as T;
}
