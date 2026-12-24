# 售后服务商加盟

页面路径为 `/alliance`，桌面和手机的“关于我们”菜单均有入口。页面结构参考[深向服务商加盟](https://deepway.com/alliance)。下列材料供 ASTRAQ 在澳洲初审服务站，审核人员须结合维修项目及经营所在地核实资质。

全站只提供中文和英文两种语言，访客可通过菜单手动切换。其他语言的内容暂时隐藏，译文保留。

## 初审材料

| 项目 | 提交要求 | 审核要点 |
| --- | --- | --- |
| 企业注册证明 | 必交 | 用 [ABN Lookup](https://abr.business.gov.au/) 查询记录或 [ASIC 注册证书](https://www.asic.gov.au/for-business-and-companies/companies/register-a-company) 核对登记名称及申请填写的 ABN 或 ACN。 |
| 重型车辆维修技师资质 | 必交 | 核对技师的相关三级职业证书或同等资质。示例包括 [AUR31120](https://training.gov.au/training/details/AUR31120) 和 [AUR32721 重型车方向](https://training.gov.au/training/details/AUR32721)。承修电动卡车时查看相关培训，涉及高压作业时核实对应能力。 |
| 维修经营许可 | 按当地要求提供 | 按[经营地点和业务范围](https://business.gov.au/registrations/register-licences-and-permits)核实经营许可、获准工种及技师资格，参考[新州](https://www.nsw.gov.au/business-and-economy/running-a-business/industry-specific-business-requirements/working-as-a-motor-vehicle-repairer)及[西澳](https://www.wa.gov.au/organisation/service-delivery/motor-vehicle-repair-licensing)的分别规定。表单不统一强制收取。 |
| 公众责任保险 | 初审选交，后续核实 | 查看保险公司或经纪人出具的 [Certificate of Currency](https://consumeraffairs.tas.gov.au/topics/licensing-and-registration/licensed-occupations/what-is-a-certificate-of-currency)，核对投保企业、险种、保额及有效期。 |
| 电工执照 | 配备持证电工时必交 | 核对执照或登记记录中的姓名、编号、类别与状态。选择“否”后清除该附件。仅提供充换电设施或承修电动卡车不会触发此项。 |
| 服务站实景照片 | 三项均必交 | 分别展示门面及招牌、重卡出入口及场地、维修工位及设备。遮挡无关人脸和车牌。 |

同一项如有多份证书，可合并为一个 PDF。只提交必要资料，遮挡税号和无关个人信息，分享他人资料前先取得许可。系统核对材料是否齐全及格式、大小，证书真伪、时效和适用范围由审核人员确认。

## 在本机试填，不发邮件

运行 `npm run trial:alliance`，打开[本地试填页](http://127.0.0.1:5174/alliance)。看到“本地试填”提示后，点击“一键填入示例资料和附件”，再点击“获取验证码”。输入页面显示的六位测试码，勾选声明并提交。可展开“查看申请邮件预览”，核对模拟收件人、表单内容和附件清单。请使用示例资料。

试填只在本机的 5174 端口运行，验证码与加密分块临时存放在内存中。重启后测试码失效。该模式不会向申请人或公司发信，也不能用来确认真实邮箱归属、外部服务可用性或收件箱投递。常规开发、预览和正式接口不会返回测试码。

## ASTRAQ 生产环境

2026 年 12 月 14 日已在 Vercel 的 `astraq-website` 项目配置以下 **Production** 变量。新部署才会读取这些设置。普通本地预览和 Preview 环境不会继承生产密钥。

- Resend 使用已验证的 `notify.astraq.com.au`，发信区域为东京。发件人由 `ALLIANCE_FROM` 指定为 `ASTRAQ <no-reply@notify.astraq.com.au>`。`RESEND_API_KEY` 仅获准使用这个子域名发信。Cloudflare 的三条发信记录位于该子域名下，主域名收件仍由 Zoho 处理。
- Upstash 的免费 Redis 实例 `astraq-alliance-redis` 位于悉尼。Vercel 集成提供 `KV_REST_API_URL` 与 `KV_REST_API_TOKEN`。代码已支持这对名称，无需重复设置另一对 `UPSTASH_*` 变量。
- 部署前已使用本机服务端和真实外部服务测试一封验证码，确认邮件进入收件箱，错误码、正确码及作废后重复使用的检查通过。发布后仍需在正式域名上验收。完整申请和附件的真实收件需另行授权。

## 重新配置或迁移

`/api/alliance` 由 Vercel 的 Node.js 函数处理。Vite 本地开发及预览使用同一套服务端逻辑。[Store 咨询](../EMAIL_SETUP.md)使用独立的验证码和收件地址。两页共用 Resend、Redis 和每小时发码限额。

1. 在 [Resend](https://resend.com/docs/dashboard/domains/introduction) 添加专用发信子域名，例如 `notify.astraq.com.au`。在域名的 DNS 管理页面按 Resend 给出的主机名、记录类型和值逐条添加，等待发信域名验证通过。保留公司主域名的收件记录。为已验证的子域名创建[仅允许发信的 API 密钥](https://resend.com/docs/api-reference/api-keys/create-api-key)。
2. 在 [Upstash](https://upstash.com/docs/redis/overall/getstarted) 创建 Redis 数据库，从连接信息中获取 HTTPS REST 地址和读写令牌。服务端需要写入验证码摘要、计数及加密分块。
3. 打开 ASTRAQ 对应的 [Vercel 项目设置](https://vercel.com/docs/environment-variables/managing-environment-variables)，进入 **Settings → Environment Variables**，选择 **Production**，添加下表中的四项。密钥和令牌应设为 Secret，不要使用 `VITE_` 前缀，不要提交到 Git 或发到聊天里。
4. 保存后，按本项目约定取得当次发布授权，再进行新部署。原有部署不会自动应用新变量。上线前如需测试真实收信，可将四项配置保存在本项目已忽略的 `.env.local` 中，使用 `npm run dev -- --host 127.0.0.1` 重启普通开发服务。仅使用获准的测试邮箱及非敏感材料。

| 环境变量 | 用途 |
| --- | --- |
| `RESEND_API_KEY` | [Resend 发信密钥](https://resend.com/docs/api-reference/emails/send-email)，仅需发信权限。 |
| `ALLIANCE_FROM` | 已验证域名下的发件地址，例如 `ASTRAQ <no-reply@notify.astraq.com.au>`。请按实际验证的域名填写。 |
| `UPSTASH_REDIS_REST_URL` | [Upstash Redis](https://upstash.com/docs/redis/features/restapi) 的 HTTPS REST 地址。也可使用 Vercel 集成生成的 `KV_REST_API_URL`。 |
| `UPSTASH_REDIS_REST_TOKEN` | 对应数据库的读写令牌，需支持 EVAL。也可使用 `KV_REST_API_TOKEN`。 |

未配置上述变量时，页面仍可预览。请求验证码会显示服务暂不可用和联系邮箱，不会发送邮件或显示提交成功。启用真实配置后，操作表单会发出真实邮件。

## 验证与收件

- 点击“获取验证码”后，服务端向填写的邮箱发送六位验证码。无论网站选择哪种语言，验证邮件的主题和正文均为英文。验证码绑定邮箱，10 分钟内有效，重新发送后旧码失效，答错 5 次即失效。同一邮箱需间隔 60 秒，每小时最多 5 次，每个 IP 每小时最多 20 次。Redis 存放限流计数、随机标识和带密钥的摘要，不存申请正文、明文附件或明文验证码。
- 申请人必须填写 11 位 ABN 或 9 位 ACN 其中一项，可以用空格分组。网页和服务端均校验号码格式，不查询企业注册状态。申请邮件按位数标明 ABN 或 ACN，并保留前导零。
- 点击“立即申请”后，服务端检查各项内容和验证码。成功的申请发往固定的 **info@astraq.com.au**，回复地址为已验证的申请人邮箱。邮件包含企业、ABN 或 ACN、联系人、电话、邮箱、州或领地、地址、手填 GST、维修车型、重卡和零部件品牌、充换电设备、电工情况、页面语言、同意声明和全部证明材料。验证码不会写入申请邮件。
- 每项可上传一份文件，共 5 至 8 份，支持 PDF、DOCX、XLSX、PPTX 或 JPG、JPEG、PNG、WebP 图片。**单个原始文件最多 10 MB，图片压缩后所有附件合计最多 20 MB**，1 MB 按 1,000,000 字节计算。浏览器优先保留证件小字，按 JPEG 质量 0.92、长边最多 3200 像素处理图片。体积较大时再降至 2800 或 2400 像素。文档保留原始内容与格式。
- 数据量不超过 4 MB 的附件和表单一次提交。超过时，浏览器按固定顺序将附件切成最多五个 4 MB 以内的分块，逐块上传，再提交文件格式、大小及其余表单字段。每次请求都小于 [Vercel 默认请求体上限](https://vercel.com/docs/errors/function_payload_too_large)，无需启用大请求体选项。
- 服务端逐次验证邮箱验证码，将分块用 AES-256-GCM 加密后临时存入现有 Upstash Redis。密钥与验证码会话、上传批次和分块编号绑定。合并时取出并删除匹配的分块，未完成的分块最多缓存 10 分钟。每个分块编码后约占 5.34 MB，每个满额申请峰值约 26.7 MB。请核对 Redis 的[单次请求限制](https://upstash.com/docs/redis/troubleshooting/max_request_size_exceeded)和可用容量。上传中断可在页面重新提交，验证码过期需重新获取。
- 服务端核对附件大小、完整性和文件格式，并按类别命名[邮件附件](https://resend.com/docs/dashboard/emails/attachments)，例如 `registration.pdf`、`workshop.jpg`。文件缺失、损坏或超限时不发申请邮件。格式检查不能替代病毒扫描。全部附件随一封邮件发送，20 MB 附件经 Base64 编码后约 26.7 MB，另有正文与邮件封装开销。正式收件测试应确认公司邮箱允许接收此大小的邮件。
- 邮件服务返回邮件 ID 后页面才会显示提交成功。同一验证码的并发申请使用同一个[幂等键](https://resend.com/docs/dashboard/emails/idempotency-keys)，防止重复投递。服务端未确认发送时保留当前页面输入，便于重试。

## 验收

运行 `npm test`、`npm run check` 和 `npm run build` 均不会发送真实邮件。运行 `npm run dev` 可本地检查菜单、州或领地、上传预览和邮箱验证。实际收件验收需使用获准的测试邮箱和非敏感样本文件，核对验证码邮件、收件箱及垃圾邮件、申请字段、附件和回复地址。接口成功只代表邮件服务已接受请求。推送与部署仍须按项目约定事先取得当次授权。

## 维修站概念图

[workshop.webp](../public/images/alliance/workshop.webp) 使用内置 Imagegen 生成，参考项目的 ASTRAQ 标志和 AT01E 车型。此图为示意图，不代表真实服务站。生成提示词如下。

> Premium photorealistic 3:2 landscape architectural photograph for an Australian truck service network. Image 1 is the exact ASTRAQ logo for the building sign. Image 2 is the white ASTRAQ cab-over truck to show at the workshop. Low-angle three-quarter view, dramatic clean lines. Leave the top 42% empty pale blue sky with the faintest soft clouds. Fill the lower width with a modern, dark graphite-blue vertically corrugated metal truck workshop. Its nearest corner rises at 30% from the left with roofline receding to the right. Place the silver raised triangular logo above the matching spaced ASTRAQ wordmark on the dark front wall at 38% from the left. A warmly lit open workshop bay on the right frames one prominent, fully visible white ASTRAQ truck facing out at a three-quarter angle, centred at 69% from the left. Keep both sign and truck within the central 75% of the frame. A little concrete forecourt and a glimpse of eucalyptus trees at the far edge. Refined late-afternoon daylight, crisp realistic materials and reflections. No overlays, people, slogans, other text or watermarks.
