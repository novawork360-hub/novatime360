# NovaTime360 v0.4

English, dependency-free static website: 14 calculators, home, About, Privacy, Terms, Contact and a 404 page. No accounts, paid APIs, backend or live ads. Cloudflare Web Analytics is installed.

## 本地预览
解压 ZIP，双击 `index.html`，即可打开首页并使用工具。所有功能在浏览器内运行。每个工具为独立页面。

## GitHub + Cloudflare Pages
1. 在现有 GitHub 账号创建新 repository（建议名称 `novatime360`，尚未验证可用性）。上传本项目文件与目录，确保 `index.html` 在仓库根目录。
2. 在现有 Cloudflare 账号新建独立 Pages 项目并连接该仓库。静态网站不需要框架、安装依赖或构建命令；发布目录为仓库根目录（`.`）。先取得真实 HTTPS 网址。
3. 确认部署网址后，以 Python 3 在本项目目录执行以下命令重新生成 canonical URL、sitemap.xml 和 robots.txt，再提交更新。请将示例 URL 替换为实际网址；不要提交示例网址。

PowerShell:
```powershell
$env:SITE_URL = 'https://YOUR-ACTUAL-SITE.example'
python build.py
```

4. 检查实际网站与每个工具的访问、移动端、链接和 XML sitemap，再提交 Search Console。
5. 广告审核通过并完成需要的隐私/同意配置后，再接入广告代码。当前左右 rail 和内容广告仅为未启用的布局钩子，移动端 anchor 计划通过广告平台配置；没有广告脚本、假广告或强制页面刷新。

## 计算限制
- 工资仅为用户输入参数推导的税前估算；没有内置任何地区的法律或税务规则。
- 跨午夜计算使用钟面时间，不处理夏令时。每日工时相同开始结束时间代表零小时；夜班可明确选择次日。
- 工作日支持自定义周末及用户输入的假日；不会自动查询公共假期。
- 输入默认不保存；用户可主动开启本地草稿保存，或保存最多20条计算结果（每工具）。Time Card 和 Timesheet 支持 CSV 下载及浏览器打印/另存 PDF。
- 隐私声明对应当前无广告、有 Cloudflare Web Analytics 版本。正式上线前确认运营联系邮箱、网址与隐私信息；添加统计或广告前更新隐私与同意配置。

## 已进行的测试
Chromium 中直接加载实际 HTML/CSS/JS 内容测试了 11 个工具的默认结果、跨午夜、24 小时夜班、无效休息时间、双周及每日双班、重叠班次、CSV 下载、增减任务、闰年、日期偏移、假日、反向换算、时长减法及 390px 移动宽度溢出检查。通过 JS 语法检查。测试环境禁止本地 URL 导航，因此尚未验证真实网络部署及浏览器页面跳转；正式部署后仍需进行端到端检查。打印界面未做完整 PDF 版面测试。

## V0.4
- Brand logo and purple-blue accents, Clock Out Calculator, Effective Hourly Rate Calculator and Live Pay Calculator.
- Live Pay offers hourly sessions and calendar-day allocation of monthly income. These estimates are not actual payments. Optional local storage, pause/resume, copy and fullscreen. Home-screen shortcut depends on browser; native widgets and background display are not included.
- V0.4 checks: Chromium direct-source tests with simulated storage and clock: 14 tool cards, original 11 default outputs, new calculator normal/invalid inputs, live pay pause/resume and restored paused state, month rollover, clear storage and 390px layout. Internal paths, canonical tags, analytics and 19 sitemap URLs checked. Actual browser navigation, storage persistence, fullscreen and clipboard require deployment testing.
