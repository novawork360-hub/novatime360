# NovaTime360 v0.5

English, dependency-free static website: 17 calculators, home, About, Privacy, Terms, Contact and a 404 page. No accounts, paid APIs, backend or live ads. Cloudflare Web Analytics is installed.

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

## V0.5 Work & Income Update
- Income Clock: fixed IANA time zone, day/month/year, multiple monthly income sources, dated changes, goal periods, precision, privacy display, JSON backup/restore, optional screen wake lock, PWA manifest and offline cache. Initial income baseline is modeled for earlier dates; future changes recorded at application time. No native widget or cloud synchronization.
- Rotating Shift Calendar: 12 months, custom cycles, compare shared off days, estimated hours and pay, CSV and all-day ICS export.
- Time Clock Tracker: clock in/break/resume/out, optional local records, monthly filter, CSV event log. Shares timestamp math with Income Clock, but does not synchronize the two separate sessions or directly import to Time Card.
- PTO Calculator: per-period accrual, planned leave, optional balance cap. No automatic legal rules or carryover expiry.
- Device clock accuracy and local storage availability are required. A powered-off device does not run JavaScript: saved timestamps reconstruct elapsed time. Offline PWA startup, wake lock, install and native clipboard/fullscreen are subject to browser support.
- Tests: Node calendar math (leap year, DST, midnight, dated change, paused elapsed time, roster and PTO), HTML link/id audit, Chromium direct-source functional tests with simulated storage and 390px layout. HTTP navigation blocked in test environment; actual offline cache, physical power-off and production deployment not verified.
- Upload update files over V0.4 without deleting other files. Retain Google/Bing/IndexNow and ads.txt. No ads installed by this update.

## V0.6 — Smart Work
- Three new tools: Smart Leave Planner, Payday Countdown, Paycheck Checker.
- Optional local roster overrides and PTO date estimates; explicit imports into leave/paycheck tools.
- Tracker: manual corrections use UTC, preserve existing v1 storage, add notes, backup and break totals.
- Income Clock: adaptive rate precision, compact view, display themes and install guidance. No changes to timestamp allocation or storage schema.
- Actual PWA install, device reboot and offline tests remain pending. No native widget, notifications while closed or cloud sync. Paycheck imports use recorded gross rates, not automatic overtime, and are session-only.
- Build: existing build.py calls v05_pages then v06_pages; deploy static HTML and assets, no build required.

## V0.7 — Global Time & Brand

Adds four browser-only tools (Time Zone Converter, Meeting Planner, Deadline Converter, World Clock), a shared website theme, searchable IANA zone suggestions, and branded result cards for five selected tools. Income Clock defaults to six decimals for new sessions; existing saved precision is respected. The central rate line stops showing a positive live rate when a work session is paused or not started. Existing storage keys and timestamp calculations are retained. The service worker cache is versioned for the new assets.

Meeting search uses 30-minute candidate starts, same-day working windows and optional weekdays. Time-zone calculations use browser IANA data; nonexistent local times are rejected and repeated times may be selected explicitly. World Clock uses the device clock and stores the city list locally. Holiday data is still entered manually. No native widgets or server-side clock verification are included.

Deployment: upload the V0.7 patch at repository root, preserving verification files and existing assets. Do not rerun older page-generation scripts over the updated HTML; they were not updated to regenerate the V0.7 markup. After deployment verify the new pages and service worker update, real installation/offline use and the physical device shutdown/restart checklist.

### V0.7.1 — Global Experience
Shared locale pickers, local Preferences and five bottom-aligned brand signatures. Currency labels do not convert amounts. Locale data is a bundled pytz/CLDR snapshot; browser time-zone rules apply.


## V0.7.2 – UI Refinement
- Removed duplicate header navigation; footer keeps All tools, About, Privacy, Terms and Contact.
- Added original logo to footer brand.
- Kept Nova Purple and Dark only in header and Preferences. Existing Light migrates to Nova Purple; System resolves once to Dark or Nova Purple.
- Updated Income Clock service-worker cache version. Calculator logic, URLs and saved financial data formats unchanged.

## V0.8 — Smart Life & Sharing
Adds 2 tools, local PNG sharing, favorites/recent tools, and an initial offline holiday manager. Holiday snapshots are limited to listed regions and 2026–2027. See source links in the manager; verify changes and employer schedules. No paid API. Original generation scripts predate this release: do not regenerate over hand-maintained pages.

## V0.9 Personal Workspace & Sharing
Upload this incremental release over V0.8. Do not run legacy generator scripts. Workspace is a non-indexed dashboard, not a calculator. Existing settings and storage keys are preserved.
