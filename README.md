# 全家买菜清单 · Family Grocery List

**说一句就记上，全家手机马上都看得到。**
**Say it once — every phone in the family sees it.**

[中文](#中文说明) · [English](#english)

![手机界面截图 · Phone screenshots](docs/screenshot.png)

---

## 中文说明

### 它能做什么

- **开口就记**：按一下大话筒说“帮我记一下两斤鸡蛋、一瓶酱油和葱”，自动拆成 3 样，数量也记上。打字也一样。
- **全家同步**：谁加了什么、谁在超市勾掉了什么，别人的手机上马上更新，还显示是谁加的。
- **没网也能用**：在超市地下室没信号照样勾，联网后自动补同步。
- **20 种语言一个版本**：简体中文、繁體中文、English、Español、हिन्दी、العربية（从右往左排版）、Français、বাংলা、Português、Русский、اردو（从右往左）、Bahasa Indonesia、Deutsch、日本語、Bahasa Melayu、한국어、Tiếng Việt、Türkçe、Italiano、ไทย。
- **听得懂混着说**：手机设成中文，家人说马来语“tolong beli sebotol susu dan roti”也能拆开；新马常见的“买 milk 和 bread, also 鸡蛋”也行。
- **照顾长辈**：大字模式、大按钮、“读给我听”把还要买的东西念出来；删错了能撤销；同一样东西说两遍不会重复。
- **自动分类**：蔬菜、水果、肉蛋水产、奶和蛋、米面、饮料、零食、调料、日用品，逛超市按区域买。可以手动改。
- **常买的一键加**：买过的东西变成小按钮，点一下就加回清单。
- **隐私**：没有账号、没有广告、没有追踪。数据只存在你自己的服务器上（一个 JSON 文件）。

### 和现有开源项目比，改进在哪里

下表整理于 2026 年 12 月，各项目之后可能有更新，请以它们的主页为准。

| | KitchenOwl | Grocy | Our Shopping List | Trug | **本项目** |
|---|---|---|---|---|---|
| 许可证 | AGPL-3.0 | MIT | AGPL-3.0 | MIT | MIT |
| 部署 | Flask + Flutter + Docker | PHP + SQLite | Node + Vue + MongoDB | Svelte + FastAPI + SQLite | **只要 Node.js，零依赖，一个文件** |
| 实时同步 | 有 | 未写明 | 有 | 有 | 有 |
| 离线后补同步 | 部分 | 无 | 不完整 | 有 | 有 |
| 说一句话拆成多样 | 无 | 无 | 无 | 需 Pebble 语音戒指 | **手机直接说，20 种语言** |

代码全部自己写，没有复制上面任何项目的代码，只借鉴了思路（见 `CREDITS.md`）。

### 怎么用起来（三选一）

**需要先装 Node.js 18 或更新版本**：https://nodejs.org

**方式 A：家里电脑，同一个 Wi-Fi（最简单，适合先试）**

1. 在本页上方点绿色的 **Code** 按钮 →「Download ZIP」，下载后解压，双击 `start_windows.bat`（Mac/Linux 运行 `sh start_mac_linux.sh`）。
2. 窗口里会显示类似 `http://192.168.1.23:8080` 的地址。
3. 家人的手机连同一个 Wi-Fi，用浏览器打开这个地址。
4. 在一部手机上点 ⚙️ →「开一个全家共用的清单」→「邀请家人」，把链接发到家庭群。

> 注意：这种方式没有 HTTPS，手机浏览器会关掉网页自带的语音按钮。这时点输入框，用**手机键盘上的话筒键**说话（讯飞、搜狗、微信键盘、Gboard、iPhone 自带键盘都有），一样会自动拆分。

**方式 B：一台便宜的云服务器（全家在不同城市、不同国家都能用）**

1. 买一台最小的云服务器（国内家人用就选国内的，比如阿里云、腾讯云轻量服务器；马来西亚/新加坡用当地或附近的机房）。
2. 上传这个文件夹，运行 `node server.js`（或 `docker compose up -d`）。
3. 有域名的话，用 `Caddyfile.example` 让 Caddy 自动申请免费 HTTPS。有了 HTTPS，语音按钮和“添加到手机桌面”都能用。
4. 想多一道锁：启动前设置 `FAMILY_PASSWORD=你的密码`，每部手机第一次在 ⚙️ →「服务器」里填一次。

**方式 C：只在一部手机上用**

不建家庭清单也能用，东西只存在这部手机里。

### 关于语音

- **iPhone（Safari）**：网页语音按钮用苹果自己的识别，国内也能用（需要 HTTPS）。
- **安卓 Chrome**：网页语音按钮依赖谷歌的识别服务，**中国大陆一般用不了**，请用键盘话筒键。
- **任何手机**：键盘话筒键永远可用，本程序负责把整句话拆成一样一样。

### 安全说明

- 邀请码（10 位）就是进入你家清单的钥匙，只发给家人。
- 所有内容只当文字显示，不会被当成代码执行。
- 服务器有简单的频率限制、大小限制；超过 30 天的删除记录会自动清理。

### 开发与测试

```bash
npm test            # 语句拆分（20 种语言）+ 服务器同步测试
npm i -D jsdom && npm run test:e2e   # 两部模拟手机的完整流程测试
```

### 文件结构

```
server.js          同步服务器（零依赖）
public/index.html  手机网页
public/app.js      界面、语音、离线队列、同步
public/parser.js   把一句话拆成清单（20 种语言）+ 自动分类
public/i18n.js     20 种语言的界面文字
public/sw.js       离线缓存
test/              自动测试
```

翻译是为本项目写的，欢迎母语者改正。

### 许可证

[MIT](LICENSE)：可以免费使用、修改和商用，保留版权声明即可。思路来源见 [CREDITS.md](CREDITS.md)。

---

## English

### What it does

- **Voice first**: tap the big microphone and say *“add milk, 2 loaves of bread and a dozen eggs”* — it becomes three items with amounts. Typing works the same way.
- **Live family sync**: anything added or ticked off shows up on every phone at once, with who added it.
- **Works offline**: tick things off in a basement supermarket; changes sync when the signal is back (newest edit of each item wins).
- **20 languages in one build**: Chinese (Simplified & Traditional), English, Spanish, Hindi, Arabic (RTL), French, Bengali, Portuguese, Russian, Urdu (RTL), Indonesian, German, Japanese, Malay, Korean, Vietnamese, Turkish, Italian, Thai.
- **Understands mixed speech**: a sentence in another language than the phone’s setting is still split; Singapore/Malaysia style *“买 milk 和 bread, also 鸡蛋”* works.
- **Elder-friendly**: large-text mode, big buttons, *Read it to me*, undo, no duplicates when an item is said twice.
- **Auto categories** (vegetables, fruit, meat & seafood, milk & eggs, staples, drinks, snacks, condiments, household) so you shop aisle by aisle; editable.
- **Often-bought chips** to re-add with one tap.
- **Private**: no accounts, no ads, no tracking. Data lives only on your own server, in one JSON file.

### Why another one?

Existing open-source lists (KitchenOwl, Grocy, Our Shopping List, Trug and others) are good, but they need Docker plus a database or several runtimes, none splits a spoken sentence into items on the phone itself (Trug does it only through a Pebble voice ring), and none is designed for older family members. This project is a single zero-dependency Node.js file plus a PWA. No code was copied from those projects; only ideas (see `CREDITS.md`).

### Run it

Requires Node.js 18+.

Download with the green **Code** button → *Download ZIP*, unzip, then in that folder:

```bash
node server.js                       # http://localhost:8080
PORT=3000 FAMILY_PASSWORD=secret node server.js
docker compose up -d                 # or with Docker
```

- **Same Wi-Fi**: open the printed `http://192.168.x.x:8080` on each phone. Without HTTPS the browser disables the page’s own voice button; use the microphone key on the phone keyboard instead — sentences are still split.
- **Cloud server**: put Caddy in front (`Caddyfile.example`) for free automatic HTTPS. HTTPS enables the voice button and *Add to Home Screen*.
- **Voice**: iPhone Safari uses Apple’s recogniser. Android Chrome uses Google’s, which is unavailable in mainland China. The keyboard microphone works everywhere.

Settings ⚙️ → *Start a shared family list* → *Invite family* sends a link; anyone who opens it joins.

### API (for other apps or voice assistants)

| Method | Path | |
|---|---|---|
| POST | `/api/lists` | create a list `{name, ops}` |
| GET | `/api/lists/:id` | snapshot |
| POST | `/api/lists/:id/ops` | `{ops:[{item:{id,name,qty,cat,done,deleted,by,createdAt,updatedAt}}]}` |
| GET | `/api/lists/:id/events` | Server-Sent Events: `snapshot`, `items`, `name` |

Send header `X-Family-Password` (or `?pw=`) when a password is set.

### Tests

```bash
npm test                              # parser (20 languages) + server sync
npm i -D jsdom && npm run test:e2e    # two simulated phones end to end
```

Translations were written for this project; corrections from native speakers are welcome.

### Licence

[MIT](LICENSE). Ideas came from the projects listed in [CREDITS.md](CREDITS.md); no code was copied from them.
