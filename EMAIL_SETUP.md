# Store 邮件功能

> “服务商加盟”使用独立的验证码和邮件接口。配置方法见[服务商加盟邮件与验收说明](docs/alliance.md)。下文中的 FormSubmit 配置仅适用于 Store 咨询。

真实网站项目：`C:\Users\WEI ZHANG\Documents\GitHub\astraq-website`。

Store 表单通过 FormSubmit 将客户姓名、邮箱、公司、产品兴趣、留言和页面语言转发至 **contact@astraq.com.au**。在收到的邮件里直接点击“回复”，收件人会是客户填写的邮箱。此静态 Vite/Vercel 网站不需要把邮箱密码或 API 密钥放进前端。

邮件的实际发件人为 FormSubmit 的代发地址。客户邮箱设置在 Reply-To，点击“回复”时使用。为了在收件列表中直接辨认客户，新邮件的主题为 `ASTRAQ | 客户邮箱 | 客户姓名 | 产品`。发件人一栏仍会显示代发服务地址，已经收到的邮件标题不会改变。

## 首次开通（收件人必须完成）

1. 在真实项目目录安装依赖：`npm install`。
2. 运行 `npm run email:verify -- --send`，向上述固定公司邮箱提交一封标注为网站测试的咨询。**此命令会发出真实请求**；普通构建、测试和不带 `--send` 的命令不会发送邮件。
3. 如果提示需要激活，登录 **contact@astraq.com.au**，在收件箱或垃圾邮件中找到 FormSubmit 的激活邮件，点击 **Activate Form**。确认对应的表单网址为 `https://www.astraq.com.au/store`。
4. 再运行一次测试命令，并确认测试咨询实际出现在收件箱中。接口返回接受成功不能单独证明已经投递到收件箱。
5. 将本次修改提交并推送到 GitHub 的部署分支，由已有的 Vercel 项目发布。发布后打开 `https://www.astraq.com.au/store`，从网页再测试一次，并确认收到完整字段、回复地址正确。

也可以直接在正式 Store 页面填写并提交一次测试来触发激活邮件。若 AJAX 请求受到验证限制，更新后的表单会提供“使用备用表单发送”按钮，通过 FormSubmit 页面完成可能需要的人机验证。更换收件邮箱时需要重新激活。

## 客户看到的行为

- 姓名、有效邮箱、产品和非空留言为必填；公司为可选。
- 提交期间防止重复点击；只有服务明确接受后才清空字段并显示已提交。
- 邮箱未激活、验证要求、网络错误或超时时保留输入，显示错误和公司邮箱，不把 HTTP 200 直接当成发送成功。
- 备用表单携带相同的全部字段、邮件主题、客户回复地址和页面网址，继续使用服务默认的人机验证及隐藏反垃圾字段。

## 本地检查

```text
npm test
npm run check
npm run build
```

官方文档：[首次提交和邮箱确认](https://formsubmit.co/)、[字段与回复地址](https://formsubmit.co/documentation)、[未激活和收信问题](https://formsubmit.co/help)。
