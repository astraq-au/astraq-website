import { ASTRAQ_HOME_URL, supplierAccessPath } from "../src/lib/aboutNavigation.js";
import { STORE_ENQUIRY_EMAIL } from "../src/lib/storeEnquiry.js";
import type { ReviewDecision } from "../src/lib/supplierWorkspace.js";

const portal = new URL(supplierAccessPath("supplier"), ASTRAQ_HOME_URL).href;
const logo = new URL("/astraq-logo.png", ASTRAQ_HOME_URL).href;
const subject = "ASTRAQ | Supplier application update · 供应商申请审核通知";
const preview = "The ASTRAQ procurement team has reviewed your application. ASTRAQ 采购团队已完成本次审核，请登录供应商平台查看详情。";

type Copy = { title: string; body: string; action: string };

const decisions: Record<ReviewDecision, { en: Copy; zh: Copy }> = {
  approved: {
    en: {
      title: "Application approved",
      body: "Thank you for your interest in supplying ASTRAQ. No further action is required at this stage.",
      action: "View application",
    },
    zh: {
      title: "供应商申请已通过审核",
      body: "感谢贵公司对 ASTRAQ 的信任。目前无需补充资料。",
      action: "查看申请",
    },
  },
  returned: {
    en: {
      title: "Changes requested",
      body: "Please sign in to read our review comments. Update the requested details or attachments, then resubmit your questionnaire for review.",
      action: "View comments",
    },
    zh: {
      title: "请修改并重新提交申请",
      body: "请登录平台查看审核意见，按要求修改调查表或补充附件后重新提交。",
      action: "查看修改要求",
    },
  },
  rejected: {
    en: {
      title: "Application unsuccessful",
      body: "Thank you for taking the time to apply. We are unable to approve your supplier application at this stage. Please sign in to read our feedback.",
      action: "View feedback",
    },
    zh: {
      title: "本次供应商申请未通过审核",
      body: "感谢贵公司提交申请。请登录平台查看审核意见，了解未通过的原因。",
      action: "查看审核意见",
    },
  },
};

// Only the decision selects the copy. Keep account details, attachments and
// free-form review comments out of both versions of the message.
export function supplierReviewEmail(decision: ReviewDecision) {
  const { en, zh } = decisions[decision];
  const team = "Procurement Team";
  const text = [
    en.title, en.body, zh.title, zh.body,
    `${en.action} / ${zh.action}\n${portal}`,
    `ASTRAQ ${team} / 采购团队\n${STORE_ENQUIRY_EMAIL}`,
  ].join("\n\n");

  // Inline styles and presentation tables also work when the inbox strips CSS.
  const font = "Arial, 'Microsoft YaHei', 'PingFang SC', sans-serif";
  const brandType = "font-family:Arial,sans-serif;font-weight:700;letter-spacing:normal;font-kerning:normal;";
  // Tighten only the S–T pair at signature size, without changing the logo artwork.
  const signatureBrand = '<span style="white-space:nowrap;">A<span class="brand-s" style="letter-spacing:-0.09em;">S</span>TRAQ</span>';
  const html = `<!doctype html>
<html lang="en-AU">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>${subject}</title>
  <style>
    @media only screen and (max-width:580px) {
      .team-zh { display:block !important; padding:2px 0 0 !important; font-size:13px !important }
    }
    @media only screen and (max-width:520px) {
      .outer { padding:0 !important }
      .inset { padding-left:22px !important; padding-right:22px !important }
      .title { font-size:23px !important; line-height:30px !important }
      .action { width:100% !important }
      .action a { padding:14px 8px !important; font-size:14px !important }
      .brand { width:82px !important; padding-right:16px !important }
      .brand img { width:82px !important; height:auto !important }
      .signature { padding-left:16px !important; font-size:14px !important; line-height:20px !important }
      .signature div { font-size:13px !important; line-height:20px !important }
      .brand-s { letter-spacing:-0.04em !important }
    }
    @media only screen and (max-width:360px) {
      .inset { padding-left:16px !important; padding-right:16px !important }
      .title { font-size:21px !important }
      .brand { width:68px !important; padding-right:12px !important }
      .brand img { width:68px !important }
      .signature { padding-left:12px !important; font-size:13px !important }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#eef3f8;font-family:${font};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preview}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#eef3f8">
    <tr><td align="center" class="outer" style="padding:32px 12px;">
      <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="max-width:600px;text-align:left;">
        <tr><td class="inset" bgcolor="#0b1e33" style="padding:21px 40px;border-bottom:3px solid #48baf1;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td style="${brandType}font-size:22px;white-space:nowrap;color:#ffffff;">ASTRAQ</td>
              <td align="right" style="font-family:${font};font-size:13px;line-height:19px;color:#ffffff;">
                Supplier Portal<br><span lang="zh-CN" style="color:#b8d6f1;">供应商平台</span>
              </td>
            </tr>
          </table>
        </td></tr>
        <tr><td class="inset" style="padding:34px 40px 30px;font-family:${font};">
          <h1 class="title" style="margin:0 0 12px;font-size:28px;line-height:35px;color:#102740;">${en.title}</h1>
          <p style="margin:0 0 24px;font-size:16px;line-height:26px;color:#364e66;">${en.body}</p>
          <div lang="zh-CN" style="border-top:1px solid #dae4ed;padding-top:23px;">
            <h2 style="margin:0 0 10px;font-size:21px;line-height:30px;color:#102740;">${zh.title}</h2>
            <p style="margin:0 0 26px;font-size:15px;line-height:27px;color:#364e66;text-wrap:balance;">${zh.body}</p>
          </div>
          <table role="presentation" class="action" cellspacing="0" cellpadding="0" border="0">
            <tr><td align="center" bgcolor="#075f9e" style="border-radius:4px;mso-padding-alt:14px 22px;">
              <a href="${portal}" style="display:block;padding:14px 22px;font-family:${font};font-size:15px;line-height:22px;font-weight:700;color:#ffffff;text-decoration:none;">
                ${en.action} &nbsp;/&nbsp; <span lang="zh-CN">${zh.action}</span>
              </a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td class="inset" bgcolor="#f6f9fc" style="padding:24px 40px;border-top:1px solid #dce5ee;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td class="brand" width="104" valign="middle" style="width:104px;padding-right:24px;">
                <img src="${logo}" width="104" height="59" alt="ASTRAQ"
                  style="${brandType}display:block;width:104px;height:auto;border:0;color:#102740;font-size:14px;">
              </td>
              <td class="signature" valign="middle" style="padding-left:24px;border-left:1px solid #c7d7e6;font-family:${font};font-size:16px;line-height:23px;color:#102740;">
                <strong style="${brandType}">${signatureBrand} ${team}</strong><span class="team-zh" lang="zh-CN" style="display:inline-block;padding-left:12px;font-size:14px;letter-spacing:1px;color:#506881;">采购团队</span>
                <div style="padding-top:5px;font-size:14px;line-height:21px;">
                  <a href="mailto:${STORE_ENQUIRY_EMAIL}" style="color:#09649d;text-decoration:none;">${STORE_ENQUIRY_EMAIL}</a>
                </div>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
  return { subject, text, html };
}
