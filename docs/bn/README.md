<h1 align="center">
  <img src="../ecu-overview.svg" width="100%" alt="Unreal Engine-এর জন্য ECU — C++ উন্নয়ন, রিড-অনলি Blueprint পরীক্ষা এবং অনুমোদন নিয়ে Actor Blueprint তৈরি ও সম্পাদনা" />
</h1>

<p align="center" lang="bn"><strong>আপনার এআই কোডিং এজেন্টের সঙ্গে Unreal Engine 5.9-এর জন্য C++ প্লাগইন ও গেমপ্লে কোডের পরিকল্পনা, বিল্ড, পরীক্ষা ও পর্যালোচনা করুন। ডিফল্টভাবে বিদ্যমান গেমপ্লে Blueprint রিড-অনলি মোডে পরীক্ষা করুন। স্পষ্ট অনুরোধ, প্রিভিউ ও অনুমোদনের পর একটি Actor Blueprint তৈরি করতে বা বিদ্যমান একটির নির্দিষ্ট একটি অংশ সম্পাদনা করতে পারেন। ECU মোট 22টি ক্লায়েন্ট সমর্থন করে।</strong></p>

<p align="center">
  <a href="../../README.md" lang="en">English</a> ·
  <a href="../zh-CN/README.md" lang="zh-CN">简体中文</a> ·
  <a href="../zh-TW/README.md" lang="zh-TW">繁體中文</a> ·
  <a href="../ja-JP/README.md" lang="ja-JP">日本語</a> ·
  <a href="../vi-VN/README.md" lang="vi-VN">Tiếng&nbsp;Việt</a> ·
  <a href="../ar/README.md" lang="ar">العربية</a> ·
  <strong lang="bn">বাংলা</strong> ·
  <a href="../ko-KR/README.md" lang="ko-KR">한국어</a> ·
  <a href="../th/README.md" lang="th">ไทย</a><br />
  <a href="../de-DE/README.md" lang="de-DE">Deutsch</a> ·
  <a href="../es/README.md" lang="es">Español</a> ·
  <a href="../fr-FR/README.md" lang="fr-FR">Français</a> ·
  <a href="../it-IT/README.md" lang="it-IT">Italiano</a> ·
  <a href="../pl/README.md" lang="pl">Polski</a> ·
  <a href="../pt-BR/README.md" lang="pt-BR">Português&nbsp;(Brasil)</a> ·
  <a href="../ru/README.md" lang="ru">Русский</a> ·
  <a href="../tr/README.md" lang="tr">Türkçe</a> ·
  <a href="../uk-UA/README.md" lang="uk-UA">Українська</a>
</p>

<p align="center">
  <a href="https://discord.gg/p5sjzMGJkx"><img src="https://img.shields.io/badge/Discord-ECU-5865F2?logo=discord&amp;logoColor=white" alt="Discord" /></a>
  <a href="https://www.npmjs.com/package/@mrbusysky/ecu"><img src="https://img.shields.io/npm/v/@mrbusysky/ecu" alt="ECU · npm" /></a>
  <a href="https://www.npmjs.com/package/@mrbusysky/ecu"><img src="https://img.shields.io/npm/dw/@mrbusysky/ecu?label=ECU&amp;logo=npm" alt="npm · ECU / 7d" /></a>
  <a href="#support"><img src="https://img.shields.io/badge/Support-ECU-F0A133?logo=githubsponsors&amp;logoColor=white" alt="ECU-কে সহায়তা করুন" /></a>
</p>

<a name="start"></a>

## দ্রুত শুরু

Node.js 22 বা তার পরের সংস্করণ এবং npm ব্যবহার করুন। C++ কম্পাইল করতে Windows, macOS বা Linux-এর জন্য আপনার Unreal Engine সংস্করণের সঙ্গে সামঞ্জস্যপূর্ণ টুলচেইন ইনস্টল করুন। এডিটর বন্ধ রেখেও ইনস্টলেশনের পরিকল্পনা দেখতে পারবেন।

```sh
npx @mrbusysky/ecu@latest setup
```

ক্লায়েন্ট বেছে নিন এবং নিশ্চিত করার আগে ফাইলগুলো কোথায় রাখা হবে তা যাচাই করুন। ইনস্টলারের দেখানো নিবন্ধনের ধাপগুলো অনুসরণ করুন। ক্লায়েন্ট আবার চালু করে সংস্করণ ও কোনো সমস্যা ধরা পড়েছে কি না দেখুন।

```sh
npx @mrbusysky/ecu@latest status --offline
```

[ইংরেজি নির্দেশিকা](../../README.md) · [ইনস্টলেশন](../installation.md) · [সামঞ্জস্য](../../COMPATIBILITY.md) · [সমস্যা সমাধানের নির্দেশিকা](../troubleshooting.md)

<a name="support"></a>

## অংশীদার ও পৃষ্ঠপোষক

পৃষ্ঠপোষকদের সহায়তায় আমরা বাস্তব Unreal Engine প্রকল্পে ECU-এর সামঞ্জস্য পরীক্ষা করি। নমুনা প্রকল্প শেয়ার করতে বা পরীক্ষায় সাহায্য করতে চাইলে Discord-এ আপনার প্ল্যাটফর্ম, ইঞ্জিনের সংস্করণ ও ক্লায়েন্টের নাম জানান।

[ECU-কে সহায়তা করুন](../../SPONSORING.md) · [Buy Me a Coffee](https://buymeacoffee.com/mrsky) · [Discord](https://discord.gg/p5sjzMGJkx)

[সমর্থিত ক্লায়েন্ট](#clients) · [ইনস্টলেশন ও আপডেট](#installation) · [এডিটর ও Unreal MCP](#mcp) · [আপনার প্রথম প্লাগইন](#first-plugin) · [কাজের ধারা](#workflows) · [প্রকল্প বা প্লাগইন বিল্ড করা](#build) · [এজেন্ট ও Unreal Engine-এর নিয়মাবলি](#agents) · [হুক ও নিরাপত্তা](#hooks) · [সেটিংস ও টুল](#settings) · [সমস্যা সমাধান](#troubleshooting) · [সাধারণ প্রশ্ন](#faq) · [অবদান ও সহায়তা](#contribute)

<a name="clients"></a>

## সমর্থিত ক্লায়েন্ট

| ইন্টিগ্রেশনের ধরন | ক্লায়েন্ট ও টার্গেট আইডি |
| --- | --- |
| ইনস্টলার পরিচালিত প্লাগইন | Claude Code (`claude`), Codex (`codex`), Antigravity (`antigravity`) |
| ঐচ্ছিক বান্ডল | Kimi Code (`kimi`), Gemini CLI (`gemini`), CodeBuddy (`codebuddy`), Qoder (`qoder`) |
| ঐচ্ছিক হুক | Grok Build editor / Cursor (`cursor`), OpenCode (`opencode`), GitHub Copilot (`copilot`), Grok Build terminal (`grok`), Qwen Code (`qwen`), Mistral Vibe (`mistral-vibe`), Hermes Agent (`hermes`), OpenClaw (`openclaw`), Kiro (`kiro`), Pi Coding Agent (`pi`) |
| শুধু স্কিল | Zed (shared Agent Skills) (`zed`), JoyCode (`joycode`), AdaL (`adal`), Trae (`trae`), DeepSeek Harness (`deepseek`) |

প্রতিটি ক্লায়েন্টের জন্য একটি ইনস্টলেশন পদ্ধতি বেছে নিন। সেটআপ উইজার্ড আগের তালিকার জায়গায় নতুন তালিকা বসায়। আগের ক্লায়েন্টগুলো রেখেই নতুন ক্লায়েন্ট যোগ করতে প্রকল্পের মূল ফোল্ডার থেকে নিচের কমান্ড চালিয়ে পরিবর্তনগুলো দেখে নিন।

```sh
npx @mrbusysky/ecu@latest install --target cursor,opencode --project . --dry-run
```

পরিকল্পনা যাচাই করার পরেই `--dry-run` সরান। ব্যবহারকারীর পুরো অ্যাকাউন্টের জন্য ইনস্টল করতে `--project .` বাদ দিন। `--target all` দিয়ে পরিচালিত তিনটি প্লাগইন আর `--target portable` দিয়ে পোর্টেবল স্কিল সমর্থনকারী 19টি ক্লায়েন্টের সবগুলো বেছে নেওয়া যায়। কেবল বিশ্বস্ত প্রকল্পে এবং যে ক্লায়েন্টগুলো এই সুবিধা সমর্থন করে সেগুলোর জন্য `--native` চালু করুন।

<a name="installation"></a>

## ইনস্টলেশন ও আপডেট

রিপোজিটরির স্থানীয় কপি থেকে ইনস্টলার ব্যবহার করলে কপিটি একটি স্থায়ী জায়গায় রাখুন। শেষ কমান্ডটি চালানোর আগে প্রস্তাবিত পরিবর্তনগুলো দেখে নিন।

```sh
git clone https://github.com/mrbusysky/ecu.git
cd ecu
node cli/ecu.mjs doctor --offline
node cli/ecu.mjs setup --target all --offline --dry-run
```

```sh
node cli/ecu.mjs setup
```

রিলিজ আর্কাইভ থেকে ইনস্টল করার আগে এর চেকসাম `SHA256SUMS` ফাইলের সঙ্গে মিলিয়ে নিন। নিজে নিবন্ধন করলে ইনস্টলার পরিচালিত `ecu-managed` মার্কেটপ্লেসের বদলে `ecu-local` ব্যবহার করুন। আপনার ক্লায়েন্টের নির্দেশনা অনুসরণ করুন।

ডিফল্টভাবে স্বয়ংক্রিয় আপডেট পরীক্ষা বন্ধ থাকে। আগে আপডেটের পরিকল্পনা দেখুন, স্থানীয় পরিবর্তনগুলো সংরক্ষণ করুন এবং ক্লায়েন্ট রিফ্রেশ করার ধাপগুলো অনুসরণ করুন। পুরোনো স্কিল দেখা গেলে ECU দ্বিতীয়বার ইনস্টল করা আছে কি না যাচাই করুন।

[GitHub Releases](../installation.md#install-from-a-github-release) · [ecu-managed](../installation.md#update-a-managed-installation) · [ecu-local](../../README.md#manual-checkout) · [পোর্টেবল স্কিল](../installation.md#portable-skills) · [DeepSeek Harness](../installation.md#deepseek-harness) · [DeepSeek + OpenCode](../../README.md#deepseek-with-opencode)

ECU ফোল্ডার থেকে `Skills/ECU/`-তে [Unreal প্রকল্পের স্কিল](../installation.md#unreal-project-skills) ইনস্টল করার আগে পরিবর্তনগুলো দেখুন। পাথ যাচাই করে তবেই `--dry-run` সরান। ক্লায়েন্টের ইনস্টলেশন আলাদা।

```sh
node cli/ecu.mjs install --unreal --project "path/to/project" --offline --dry-run
```

<a name="mcp"></a>

## এডিটর ও Unreal MCP

সম্পাদকে Unreal MCP ও প্রয়োজনীয় টুলসেটগুলো চালু করুন। All Toolsets ঐচ্ছিক। Unreal Assistant-এ হালনাগাদ ক্লায়েন্ট বেছে নিন। প্যানেল নিজেই ক্লায়েন্টকে এডিটরের সঙ্গে যুক্ত করবে। Unreal MCP পরিচয় যাচাই করে না। সার্ভার কেবল স্থানীয় ঠিকানা 127.0.0.1-এ চালান। বাইরের সংযোগের জন্য পোর্ট খুলবেন না। একবারে একটি টুল কল করুন। সংযোগ সক্রিয় থাকা পর্যন্ত আগে পাওয়া টুলের তালিকাই ব্যবহার করুন।

আগে সরাসরি উপলভ্য টুলগুলো ব্যবহার করুন। সার্চ মোডে প্রয়োজন হলেই `list_toolsets` চালান। এই টুলটি না থাকলেও এডিটর চালু থাকতে পারে।

- **Edit → Plugins → Unreal MCP**
- **Edit → Editor Preferences → Unreal Assistant**

টার্মিনাল থেকে এজেন্ট চালু করতে যে ফোল্ডারে `.uproject` ফাইলটি আছে সেখানে যান। তার আগে প্রতিটি প্রকল্পের জন্য একবার সংযোগ কনফিগার করুন। Claude Code বা Codex-এর জন্য এডিটর কনসোলে সংশ্লিষ্ট কমান্ডটি চালান।

| ক্লায়েন্ট | Unreal Engine |
| --- | --- |
| Claude Code | `ModelContextProtocol.GenerateClientConfig ClaudeCode` → `.mcp.json` |
| Codex | `ModelContextProtocol.GenerateClientConfig Codex` → `.codex/config.toml` |
| Antigravity | Manage MCP Servers → View raw config |

আগে থেকে ফাইলটি না থাকলেই Codex `.codex/config.toml` তৈরি করে। বিদ্যমান সেটিংস অক্ষুণ্ণ রাখুন। Antigravity-তে মূল কনফিগারেশন খুলে `mcpServers` অংশে নিচের এন্ট্রি যোগ করুন।

```text
"unreal-mcp": { "serverUrl": "http://127.0.0.1:8000/mcp" }
```

### অফলাইনে Unreal MCP-এর ঠিকানা তুলনা করুন

ECU রিপোজিটরির মূল ফোল্ডার থেকে এই কমান্ডটি চালান। উদাহরণের পাথের জায়গায় আপনার প্রজেক্টের ফোল্ডার বা `.uproject` ফাইলের পাথ দিন।

```sh
node cli/ecu.mjs doctor --compare-mcp --project "/path/to/Game.uproject" --offline
```

ECU তিনটি ক্লায়েন্টের (Claude Code, Codex ও Antigravity) সেটিংসে থাকা হোস্ট, পোর্ট ও URL পাথ তুলনা করে। এটি কোনো ফাইল পরিবর্তন করে না বা সংযোগ পরীক্ষা করে না। [ফলাফল কীভাবে বুঝবেন](../troubleshooting.md#unreal-mcp-addresses-differ-between-clients)

### সেটআপ যাচাই

| ক্লায়েন্ট | সমস্যা নির্ণয় | পরিকল্পনা |
| --- | --- | --- |
| Claude Code | `/ecu:doctor` | `/ecu:plan` |
| Codex | `$ecu:doctor` | `$ecu:plan` |
| Antigravity | `/ecu-doctor` | `/ecu-plan` |
| পোর্টেবল স্কিল | `ecu-doctor` | `ecu-plan` |

পোর্টেবল স্কিল ব্যবহার করলে নাম উল্লেখ করে ক্লায়েন্টকে স্কিলটি চালাতে বলুন। সমস্যা নির্ণয়ের সময় প্রকল্প, ইঞ্জিন, টুলচেইন ও MCP পরীক্ষা করা হয়। Codex-এ `/hooks` দিয়ে হুকগুলো পর্যালোচনা করুন এবং `$ecu:install-agents` দিয়ে এজেন্ট ইনস্টল করুন। Claude Code-এ `/ecu:install-rules` ব্যবহার করা যায়।

<a name="first-plugin"></a>

## আপনার প্রথম প্লাগইন

**অনুরোধের উদাহরণ**

> `/ecu:new-editor-plugin OrbitCheck` কোনো ম্যাটেরিয়ালে ব্যবহৃত হয়নি এমন টেক্সচারের তালিকা দেখানোর জন্য Tools মেনুতে একটি অপশন যোগ করো। কোন ফাইলগুলো বদলাবে আর কী কী পরীক্ষা করবে তা দেখাও। সম্পাদনার আগে আমার অনুমোদনের জন্য অপেক্ষা করো।

মডিউলের বিন্যাস, নির্ভরতা ও নামের সংঘাত যাচাই করুন। অনুমোদনের পরে এমন একটি স্বয়ংক্রিয় পরীক্ষা যোগ করুন যা শুরুতে ব্যর্থ হবে। ফিচারটি তৈরি করে নিশ্চিত করুন যে প্লাগইন লোড হয়, মেনু কাজ করে এবং পরীক্ষাগুলো সফল হয়। কমিটের আগে পরিবর্তনগুলো পর্যালোচনা করুন।

<a name="workflows"></a>

## কাজের ধারা

সারণিতে Claude Code-এর রীতিতে 44টি কাজের ধারা ও Details প্যানেলের দুটি পুরোনো কমান্ডের নাম দেওয়া আছে। কমান্ডের শুরুতে `/ecu:` এর বদলে Codex-এর জন্য `$ecu:`, Antigravity-র জন্য `/ecu-` এবং পোর্টেবল স্কিলের জন্য `ecu-` ব্যবহার করুন। বিল্ড, গেম প্যাকেজিং ও ম্যাটেরিয়াল পরীক্ষার কমান্ড সরাসরি চালান।

[নির্বাচনের নিয়ম](../../COMPATIBILITY.md#workflow-coverage) অনুযায়ী প্রতিটি বিন্যাসে 43টি এন্ট্রি স্বয়ংক্রিয়ভাবে বাছাই করা যায়। ক্লায়েন্ট আসলে কোনটি বেছে নিয়েছে তা সেশনে যাচাই করুন।

| কমান্ড | কাজ |
| --- | --- |
| `/ecu:doctor [folder]` | পরিবেশ পরীক্ষা করে সমস্যা সমাধানের উপায় জানায় |
| `/ecu:plan <what>` | মডিউল ও পরীক্ষার পরিকল্পনা করে আপনার অনুমোদনের অপেক্ষায় থাকে। অনুমতি পেলে প্রতিটি ধাপের অগ্রগতি একই পরিকল্পনায় লিখে রাখে, যাতে আপনি সেখান থেকে কাজ চালিয়ে যেতে বলতে পারেন। |
| `/ecu:new-editor-plugin <Name> [what]` | Editor, Runtime বা উভয় ধরনের মডিউলসহ প্লাগইনের কাঠামো দেখায় ও তৈরি করে |
| `/ecu:add-module <plugin> <Name> [Type] [LoadingPhase]` | মডিউল যোগ করে প্লাগইনের ডেসক্রিপ্টর হালনাগাদ করে |
| `/ecu:add-menu-button <where> <label>` | মেনু বা টুলবারে একটি অ্যাকশন যোগ করে |
| `/ecu:add-editor-tab <Name>` | ডক করা যায় এমন একটি Slate ট্যাব তৈরি করে |
| `/ecu:details-panel-customization-and-review <Type>` | Details প্যানেল প্রয়োজনমতো সাজায় বা পর্যালোচনা করে |
| `/ecu:details-panel-customization <Type>` | `details-panel-customization-and-review`-এর আগের নাম। সরাসরি অনুরোধ করলেই চলে। |
| `/ecu:add-details-customization <Type>` | `details-panel-customization-and-review`-এর আগের নাম। সরাসরি অনুরোধ করলেই চলে। |
| `/ecu:add-settings-page <what>` | ব্যক্তিগত সেটিংসের জন্য Editor Preferences এবং সবার জন্য প্রযোজ্য ডিফল্ট মানের জন্য Project Settings ব্যবহার করে |
| `/ecu:add-asset-type <Name>` | অ্যাসেটের ধরন, ফ্যাক্টরি ও নামের প্রিফিক্স নির্ধারণ করে |
| `/ecu:add-commandlet <Name>` | গ্রাফিক্যাল ইন্টারফেস ছাড়া চলবে এমন ব্যাচ কাজের পরিকল্পনা দেখায় |
| `/ecu:add-mcp-toolset <what>` | Unreal MCP দিয়ে প্লাগইনের কাজগুলো চালানোর সুযোগ দেয় |
| `/ecu:add-replicated-feature <what>` | রেপ্লিকেশন যোগ করে ও সার্ভারে অনুরোধ যাচাই করে |
| `/ecu:add-online-service <feature> [service]` | সাইন-ইন, সেশন বা অ্যাচিভমেন্ট যুক্ত করে |
| `/ecu:add-dedicated-server [platform]` | ডেডিকেটেড সার্ভার সমর্থিত কি না যাচাই করে ও সার্ভারের কোড আলাদা রাখে |
| `/ecu:add-backend-service <feature> [provider]` | সেবাদাতা বেছে নেয় ও অফলাইনে পরীক্ষার পরিকল্পনা করে |
| `/ecu:editor-script <task> [folder]` | কেবল এডিটরে চলবে এমন Python ব্যাচ কাজের পরিকল্পনা দেখায় |
| `/ecu:blueprint [object-path] <question>` | ডিফল্টভাবে রিড-অনলি মোডে নির্দেশ ও ডেটার প্রবাহ অনুসরণ করে। আলাদা স্পষ্ট অনুরোধ, প্রিভিউ ও অনুমোদনের পর বিদ্যমান Actor Blueprint-এর নির্দিষ্ট একটি অংশ সম্পাদনা করে বা যাচাই করা ফোল্ডারে একটি Actor Blueprint তৈরি করে। `BP_` দিয়ে শুরু হওয়া অনুমোদিত নামটি হুবহু ব্যবহার করে। বিদ্যমান অ্যাসেট ওভাররাইট করে না। |
| `/ecu:review-blueprint-creation <question>` | দেওয়া তথ্য থেকে Actor Blueprint-এর নাম, গন্তব্য ও সংরক্ষণের শর্ত যাচাই করে। |
| `/ecu:trace-blueprint-branches <question>` | দেওয়া তথ্য থেকে Blueprint-এর শাখা অনুসরণ করে এবং ইনস্ট্যান্সের মান তুলনা করে। |
| `/ecu:review-blueprint-undo-redo <question>` | শুধু দেওয়া রেকর্ড থেকে কম্পাইলের আগে ও পরে Blueprint-এর Undo ও Redo ফলাফল পর্যালোচনা করে। এডিটরের অবস্থা বদলায় না। |
| `/ecu:diagnose-missing-assets [asset path] <question>` | অনুপস্থিত বা ভুলভাবে লোড হওয়া অ্যাসেটের উৎসের রেফারেন্স থেকে রানটাইমে সেটির ব্যবহার পর্যন্ত অনুসরণ করে। প্রকল্পে কোনো পরিবর্তন করে না। |
| `/ecu:diagnose-packaging-failure <question>` | আবার প্যাকেজ না করে শুধু দেওয়া UAT ও `COOK` লগ থেকে এক্সিট কোড এবং প্রথম যে প্যাকেজটি পাওয়া যায়নি তার নাম জানায়। কারণ, আর্কাইভ তৈরি ও গেম চালুর জন্য আলাদা আলাদা প্রমাণ দরকার। |
| `/ecu:review-game-features <question>` | প্রকল্পে কোনো পরিবর্তন না করে শুধু দেওয়া রেকর্ড থেকে ঐচ্ছিক Game Feature প্লাগইনের নির্ভরতা এবং কম্পোনেন্ট যোগ ও অপসারণের প্রক্রিয়া পর্যালোচনা করে। |
| `/ecu:review-level-switches <question>` | এডিটরের বর্তমান ও সংরক্ষিত মান তুলনা করে। লেভেল বদলালে, আবার লোড করলে বা নতুন লেভেল তৈরি করলে কোন অসংরক্ষিত পরিবর্তন হারাতে পারে তা জানায়। এডিটরে কোনো পরিবর্তন করে না। |
| `/ecu:trace-ability <question>` | বিদ্যমান রেকর্ড থেকে GAS-এ অ্যাবিলিটি দেওয়া ও সক্রিয় করা, ব্যবহারের খরচ, কুলডাউন ও ক্লায়েন্টের পূর্বানুমান সংক্রান্ত সমস্যা নির্ণয় করে। কোনো অ্যাবিলিটি সক্রিয় করে না বা গেমের অবস্থা বদলায় না। GAS ও নিজস্ব অ্যাবিলিটি সিস্টেমে সরঞ্জাম আর ইফেক্ট কীভাবে একে অপরকে প্রভাবিত করে, তাও খতিয়ে দেখে। |
| `/ecu:trace-mass-smart-objects <question>` | শুধু আপনার দেওয়া রেকর্ড থেকে Mass Entity প্রসেসরের করা আপডেট, Mass থেকে Actor-এ ডেটা সিঙ্ক করার প্রক্রিয়া ও Smart Object-এর স্লট সংরক্ষণ পরীক্ষা করে। প্রকল্পে কোনো পরিবর্তন করে না। |
| `/ecu:trace-pcg <question>` | শুধু আপনার দেওয়া রেকর্ড থেকে Unreal-এর PCG গ্রাফে বিভিন্ন সেলের আউটপুট অনুপস্থিত, অসংগত বা ধীর হওয়ার কারণ খোঁজে। নতুন করে আউটপুট তৈরি করে না। |
| `/ecu:check-generated-layout <question>` | শুধু আপনার দেওয়া রেকর্ড থেকে একই লেভেল বিন্যাস আবার তৈরি করা যায় কি না এবং প্রয়োজনীয় প্রস্থানপথগুলোতে পৌঁছানো যায় কি না আলাদাভাবে যাচাই করে। জেনারেটর আবার চালায় না। |
| `/ecu:trace-animation <question>` | মন্টাজ চললেও নির্দিষ্ট বোনগুলো কেন নড়ছে না, তা শুধু আপনার দেওয়া গ্রাফ বা পোজের রেকর্ড থেকে খুঁজে দেখে। এডিটর থেকে কোনো তথ্য চায় না বা গ্রাফ এক্সপোর্ট করে না। |
| `/ecu:inspect-material-shaders <question>` | শুধু আপনার দেওয়া তথ্য থেকে মেশে কোন ম্যাটেরিয়াল যুক্ত আছে, কোন প্যারামিটারের মান ওভাররাইড করা হয়েছে এবং গ্রাফের নোডগুলো কীভাবে যুক্ত তা পরীক্ষা করে। শেডারের পরিসংখ্যান ও GPU-তে মাপা সময় আলাদাভাবে দেখায়। এডিটর বা প্রিভিউতে কোনো পরিবর্তন করে না। |
| `/ecu:trace-gameplay-ui <question>` | গেম বা এডিটর পরিবর্তন না করে UMG, Slate ও CommonUI-তে ফোকাস, ইনপুটের গতিপথ, একই কলব্যাক বারবার চলা এবং পর্দায় ভুল মান দেখানোর কারণ খোঁজে। |
| `/ecu:fab <question>` | Fab-এর পণ্য, বিক্রেতা ও আপনার লাইব্রেরির অ্যাসেট খুঁজে দেখে। লাইসেন্সের দাম ও সামঞ্জস্য তুলনা করে এবং কিছু ডাউনলোড না করেই ইমপোর্টের রেকর্ড করা অবস্থা ব্যাখ্যা করে। নির্দিষ্ট কনটেন্ট ইমপোর্ট করতে বললে আগে বিবরণ দেখায় এবং ডাউনলোডের আগে আপনার অনুমোদন চায়। |
| `/ecu:fix-crash <symptom or report>` | ক্র্যাশের তথ্য সংশ্লিষ্ট বিল্ডের সঙ্গে মিলিয়ে সমস্যাটি আবার ঘটিয়ে দেখায় |
| `/ecu:optimize-level [scope]` | লোড করা লেভেল বা নির্বাচিত অ্যাক্টরের স্ট্যাটিক মেশ, আলো ও গাছপালার ৪০টি সেটিং কোনো পরিবর্তন ছাড়াই পরীক্ষা করুন। ডিফল্ট বিশ্লেষণ ও `preview` শুধু তথ্য দেখায়। [UE 5.9-এর ঐচ্ছিক প্লাগইন](../installation.md#optional-level-edits-in-ue-59) দিয়ে মাত্র পাঁচটি পরীক্ষার ক্ষেত্রে পরিবর্তন প্রয়োগ (`apply`) বা ফিরিয়ে নেওয়া (`undo`) যায়। প্রতিটি কাজের জন্য আলাদা করে সম্মতি দিতে হয়। |
| `/ecu:profile <scenario and metric>` | একইভাবে বারবার মাপা পারফরম্যান্সের ফলাফল তুলনা করে |
| `/ecu:upgrade-engine <current> to <target>` | সামঞ্জস্য যাচাই করে নিরাপদে ইঞ্জিন আপগ্রেডের পরিকল্পনা করে |
| `/ecu:build [--project <path>] [--target <name>] [--plugin <name>] [--mode <operation>] [--package] [--no-reopen]` | টার্গেট বেছে নিয়ে বিল্ড করে বা পরে চালানোর জন্য স্ক্রিপ্ট তৈরি করে |
| `/ecu:validate-content <scope>` | বিদ্যমান C++ ভ্যালিডেটর দিয়ে অ্যাসেট যাচাই করে |
| `/ecu:package-game Win64 Development [--smoke <map>]` | গেমের আর্কাইভ তৈরি করে এবং চাইলে শুরুর ম্যাপ পরীক্ষা করে |
| `/ecu:test [filter]` | এডিটরে বা গ্রাফিক্যাল ইন্টারফেস ছাড়া স্বয়ংক্রিয় পরীক্ষা চালায়। গেম পুনরায় চালুর পর ইনভেন্টরি ফিরেছে কি না পর্যালোচনা করতে শুধু দেওয়া রেকর্ড থেকে আইটেমের ID মেলায়। গতি বা ঝিকিমিকি যাচাই করতে ঘটনার আগে, চলাকালীন ও পরের ফ্রেমগুলো পরীক্ষা করে। |
| `/ecu:review [base or files]` | গুরুত্ব অনুযায়ী সমস্যা সাজায়। পর্যালোচনা স্বাধীনভাবে হয়েছে, লেখক নিজে করেছেন নাকি তা যাচাই করা যায়নি, সেটি আলাদা করে জানায়। অনুমোদিত সংশোধন সর্বোচ্চ তিন দফায় আবার পরীক্ষা করে। |
| `/ecu:fix-bug <what goes wrong>` | পরীক্ষার মাধ্যমে বাগটি আবার ঘটিয়ে দেখায় ও সংশোধন যাচাই করে |
| `/ecu:refactor <what>` | আচরণ অপরিবর্তিত রেখে কোডের কাঠামো বদলায় |
| `/ecu:refactor-clean [scope]` | কোড অব্যবহৃত বলে নিশ্চিত হওয়ার পর কেবল আপনার অনুমোদন নিয়ে তা সরায় |

### গেমপ্লে পর্যালোচনা

শুধু পড়ে পর্যালোচনা করতে `/ecu:review` কমান্ডে প্রত্যাশিত নিয়ম আর একই খেলোয়াড়ের একবারের চেষ্টার রেকর্ড দিন। শুধু ওই রেকর্ডগুলো ব্যবহার করতে বলুন। প্রমাণ যথেষ্ট না হলে ECU কী কী তথ্য নেই তা জানিয়ে থেমে যায়। Unreal খোলে না, পরীক্ষা চালায় না বা সেভ করা গেমে কোনো পরিবর্তন করে না।

- [নিয়মগুলোর পারস্পরিক প্রভাব](../../skills/unreal-standards/references/build-and-test.md#gameplay-interactions-ecu)। প্রতিটি মান কোন সিস্টেম নিয়ন্ত্রণ করে, পরিবর্তন কখন কার্যকর হয় এবং একই টিকে খেলোয়াড় বোতাম ছেড়ে দিলে ও কাজটি বাতিল করলে কী হওয়া উচিত, তা `/ecu:plan` দিয়ে নির্ধারণ করুন।
- [নিয়ন্ত্রণ, চলাফেরা ও লড়াই](../../skills/unreal-standards/references/build-and-test.md#player-controls-movement-and-combat-ecu)। `/ecu:test` কমান্ডে শুধু পরীক্ষার পরিকল্পনা তৈরি করতে বলুন। দোকানে কন্ট্রোলারের সংযোগ বিচ্ছিন্ন হলে কি আগের আইটেমটিই নির্বাচিত থাকে, নির্দেশনায় কিবোর্ডের কী দেখা যায় আর একবার নিশ্চিত করলে ঠিক একটি আইটেম কেনা হয়? অন্য উদাহরণগুলোতে আছে বিভিন্ন ফ্রেম রেটে লাফের উচ্চতা, আঘাত ও সংঘর্ষের সময়, রিলোডে বাধা পড়া, চার্জ করে গুলি ছোড়া এবং রঙের ওপর নির্ভর না করে সংগ্রহযোগ্য আইটেম চেনা।
- [অ্যাবিলিটি ও সরঞ্জাম](../../skills/unreal-standards/references/gameplay-abilities.md#abilities-equipment-and-synergies-ecu)। `/ecu:trace-ability` দিয়ে দেখুন, কোনো অস্ত্র সরিয়ে নিলেও অন্য উৎস থেকে পাওয়া একই অ্যাবিলিটি বজায় থাকে কি না। একাধিক ইফেক্ট জমা হওয়া, সেট বোনাস, পরস্পরবিরোধী অবস্থা, একটির প্রভাবে অন্য ইফেক্ট সক্রিয় হওয়া এবং বাতিল করা অ্যাবিলিটির খরচ ও কুলডাউন তুলনা করুন।
- [অগ্রগতি, ইনভেন্টরি ও সেভ করা গেম](../../skills/unreal-standards/references/save-games.md#progression-inventory-and-persistence-ecu)। একজন খেলোয়াড়ের কাছে 10টি মুদ্রা আছে। নদী পার হতে তিনি 3টি খরচ করেন। গন্তব্যে পৌঁছে তাঁর কাছে 7টি মুদ্রা থাকার কথা, খেলা আবার শুরু করলেও 7টিই থাকা উচিত। গন্তব্য ও মুদ্রার সংখ্যা দুটোই যাচাই করুন। ডেটা স্থানান্তরের পর কোয়েস্টের পুরস্কার, আগেভাগে আইটেম সংগ্রহ, আইটেম তৈরি ও হস্তান্তর, একসঙ্গে একাধিক লেভেল বাড়া এবং লেভেলের ঊর্ধ্বসীমা যাচাই করতেও একইভাবে আগের ও পরের অবস্থা তুলনা করুন।

### Unreal-এর রেকর্ড ব্যবহার

আপনার অনুরোধের সঙ্গে প্রাসঙ্গিক রেকর্ড দিন এবং কোন দৃশ্যে বা অ্যাসেটে কখন সমস্যা দেখা দিয়েছে তা জানান।

- Details প্যানেলের লক খোলার আগে ও সিঙ্কের পরে অবজেক্টের ID, লেনদেনের ইতিহাস ও মান তুলনা করুন। ইতিহাস না থাকলে সম্পাদনা বন্ধ রাখুন।
- অফলাইন যাচাইয়ে একটি অ্যাসেটের নাম বদলের কৃত্রিম প্রতিবেদন পরীক্ষা করা হয়। প্রকল্পে প্রিভিউ দেখা ও পরিবর্তন করার জন্য আলাদা অনুমোদন নিন।
- [Fab](../../skills/unreal-mcp/references/fab-install.md) থেকে ইমপোর্টের জন্য শুধু আপনার মালিকানাধীন বা বিনামূল্যে পাওয়া যায় এমন কনটেন্টের নাম দিন। প্রকল্প ও ফরম্যাট নিশ্চিত করে ডাউনলোডের আগে প্রিভিউ অনুমোদন করুন। এডিটরে ইমপোর্ট শেষ হলে ফলাফল যাচাই করুন। এরপর এই ইমপোর্টে তৈরি হওয়া নতুন অসংরক্ষিত প্যাকেজগুলোর মধ্যে কোনগুলো সংরক্ষণ করতে হবে তা নির্দিষ্ট করে শুধু সেগুলোর জন্য আলাদা অনুমোদন দিন।
- `fix-bug` দিয়ে [Chaos](../../skills/unreal-standards/references/physics-collision.md)-এ দুই কম্পোনেন্টের সংঘর্ষ ও ওভারল্যাপের সেটিংস তুলনা করুন। ম্যাপ বদলানোর আগে [World Partition](../../skills/unreal-standards/references/world-partition.md)-এর সেল, Data Layers ও OFPA-এর বাহ্যিক প্যাকেজগুলো যাচাই করুন।
- [Sequencer](../../skills/unreal-standards/references/sequencer.md)-এর অবজেক্ট বাইন্ডিং ও ক্যামেরা বদলের সময়ের সঙ্গে Movie Render Graph-এর আউটপুট ফ্রেমগুলো মিলিয়ে দেখুন।
- চরিত্র আবার স্পন করার পর `trace-gameplay-ui` দিয়ে [CommonUI](../../skills/unreal-standards/references/gameplay-ui.md)-এর ইনপুট রাউটিং ও MVVM-এর সাবস্ক্রিপশন মিলিয়ে দেখুন। `trace-animation` শুধু আপনার দেওয়া রেকর্ড থেকে [IK Retargeter](../../skills/unreal-standards/references/animation-rigging.md) ও Control Rig পরীক্ষা করে। চলমান এডিটর থেকে রিগের তথ্য পড়ে না।
- `plan` দিয়ে প্রথমে ইঞ্জিনের নিজস্ব অডিও অক্লুশন ব্যবস্থা যাচাই করুন। শব্দ পরোক্ষ পথে পৌঁছানোর প্রয়োজন হলে বিকল্প হিসেবে [Vercidium Audio](../../skills/plan/SKILL.md) বিবেচনা করুন।
- `profile` দিয়ে [Nanite](../../skills/unreal-standards/references/rendering-lighting.md), Lumen ও MegaLights বিশ্লেষণের জন্য একই পরিস্থিতিতে নেওয়া পারফরম্যান্স রেকর্ড দিন। রেন্ডার করতে কত সময় লাগে এবং দৃশ্যটি কেমন দেখায় তা আলাদাভাবে বিচার করুন।
- `fix-bug` দিয়ে Landscape-এর কোন অংশ [RVT](../../skills/unreal-standards/references/landscape-foliage.md#ground-and-grass)-এর আওতায় পড়ে আর স্যাম্পলার কোন অ্যাসেট ব্যবহার করে তা আলাদাভাবে দেখুন। হাতে বসানো গাছপালা ও PCG দিয়ে তৈরি গাছপালা আলাদা করে চিহ্নিত করুন। [Groom](../../skills/unreal-standards/references/landscape-foliage.md#groom-binding-and-visibility)-এর বাইন্ডিং ও LOD যাচাই করুন।
- পেইন্ট লেয়ারের ওজন আর ঘাসের মাস্ক মিলিয়ে দেখুন। বাতাসের প্রভাবের জন্য কত দূরত্বে [WPO](../../skills/unreal-standards/references/landscape-foliage.md#surviving-instances-and-wind) বন্ধ হয় তা দেখুন।
- [`editor-script`](../../skills/editor-script/SKILL.md) দিয়ে শুধু ম্যাটেরিয়াল গ্রাফের প্রস্তাবিত নোড বিন্যাস বা স্কেলার প্যারামিটারের ওভাররাইড পর্যালোচনা করুন। এটি ম্যাটেরিয়ালে কোনো পরিবর্তন করে না। একটি প্রিভিউও অসংরক্ষিত বা যাচাইবিহীন থাকলে পুরো ব্যাচ থেমে যায়।
- `review` দিয়ে [Geometry Scripting](../../skills/unreal-standards/references/geometry-script.md)-এ মেশের পুনর্ব্যবহার, পুরোনো ফলাফল ও সংঘর্ষ পরীক্ষা করুন।
- UE 5.9-এ শুধু স্পষ্টভাবে চালু করা প্লাগইনগুলো পর্যালোচনা করুন। [Mutable](../../skills/unreal-standards/references/opt-in-plugins.md)-এর শ্রেণি Production। Mover, GameplayCameras, UnrealCanvas ও InputToolset-এর শ্রেণি Experimental। রানটাইমে কোনটি পাওয়া যাচ্ছে তার জন্য আলাদা প্রমাণ দরকার।
- `validate-content` দিয়ে রেকর্ড থেকে সংলাপ, কোয়েস্ট ও [StateTree](../../skills/unreal-standards/references/build-and-test.md#cross-asset-references)-এর সংযোগগুলো যাচাই করুন। [`check-evidence.mjs`](../../skills/unreal-standards/references/blueprints.md#review-a-headless-compile) কম্পাইল না করেই Blueprint-এর ১ থেকে ৩২টি অনুমোদিত পাথের তালিকা পরীক্ষা করে।
- `package-game` ডিফল্টভাবে Development ব্যবহার করে। Win64 Shipping চাইলে তা স্পষ্টভাবে উল্লেখ করুন। গেমের বিল্ডের তথ্যসম্বলিত ফাইল (`receipt`) ও গেমটি চালু হওয়ার প্রমাণ আলাদাভাবে যাচাই করুন।
- মাল্টিপ্লেয়ার যাচাই করতে সার্ভার ও দুই ক্লায়েন্টের জন্য তিনটি পৃথক প্রসেসের রেকর্ড দিন। সার্ভারটি গেমের জন্য আসলে কোন পোর্টে বাইন্ড করেছে তাও দেখান।

দেখুন [Unreal-এ যাচাইয়ের ফলাফল](../../COMPATIBILITY.md#unreal-validation) এবং [Windows-এ Codex তালিকায় থাকা স্কিল পড়তে না পারলে করণীয়](../troubleshooting.md#codex-lists-a-skill-but-cannot-read-it-on-windows)।

<a name="build"></a>

## প্রকল্প বা প্লাগইন বিল্ড করা

ফাংশনের ভেতরের কিছু পরিবর্তন Live Coding দিয়ে প্রয়োগ করা যায়। হেডার, রিফ্লেকশন, `Build.cs` বা `.uplugin` বদলালে কিংবা মডিউল বা প্লাগইন যোগ করলে বিল্ডের আগে এডিটর বন্ধ করুন। প্লাগইনের আপডেট কম্পাইল করার আগে `Version` ও `VersionName` যাচাই করুন।

এডিটর বন্ধ করলে প্যানেলের সেশন শেষ হয়। কাজ সংরক্ষণ করুন, বিল্ড টার্গেট যাচাই করুন, নিজে এডিটর বন্ধ করে প্রস্তুত করা স্ক্রিপ্টটি চালান। ফলাফল যাচাই করতে প্রকল্পটি আবার খুলুন। শুধু স্ক্রিপ্ট তৈরি করলে কম্পাইল শুরু হয় না।

| OS | `Saved/ECU/` |
| --- | --- |
| Windows | `ECUBuild.bat` |
| macOS | `ECUBuild.command` |
| Linux | `ECUBuild.sh` |

টার্মিনাল থেকে কাজ করলে এডিটর বন্ধ করার আগে অনুমোদন দিন। বন্ধ রাখতে `--no-reopen` ব্যবহার করুন। উদাহরণে আপনার প্রকল্পের টার্গেট ও ফাইলের পথ বসান।

| কাজ | কমান্ড |
| --- | --- |
| কম্পাইল না করে IDE-র প্রকল্প ফাইল নতুন করে তৈরি | `/ecu:build --mode regenerate` |
| ফাইল নতুন করে তৈরি ও কম্পাইল | `/ecu:build --target PilotEditor --mode regenerate-build` |

### প্রথমবার চালুর পর বিদ্যমান বিল্ড যাচাই

ECU রিপোজিটরির স্থানীয় কপির মূল ফোল্ডার থেকে আগের বিল্ডের অপশনগুলো দিয়ে এই কমান্ড চালান। স্ট্যাটাস পরীক্ষা করলে নতুন বিল্ড শুরু হয় না বা `Saved/ECU/` ফোল্ডারে কিছু লেখা হয় না। ফলাফল `stale` হলে ইনক্রিমেন্টাল বিল্ডের আগে পরিবর্তনগুলো খতিয়ে দেখুন।

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot" --status
```

### প্যাকেজ তৈরি

ডিফল্টভাবে প্লাগইন প্যাকেজে সোর্স কোড থাকে। দ্বিতীয় কমান্ডটি বর্তমান ডেস্কটপ প্ল্যাটফর্মের জন্য আগে থেকেই কম্পাইল করা প্লাগইনের প্যাকেজ তৈরি করে। একই ইঞ্জিন বিল্ড ব্যবহার করে নতুন একটি প্রকল্পে সেটি পরীক্ষা করুন। পুরো প্যাকেজটি রাখুন। পাবলিক হেডার ও মডিউলের বিল্ডের নিয়মের জন্য `Source/` এবং লিংকারের ইনপুটের জন্য `Intermediate/` ফোল্ডার প্রয়োজন।

```text
/ecu:build --plugin OrbitCheck --package
/ecu:build --plugin OrbitCheck --package --binary-only
```

গেমের প্যাকেজ আলাদাভাবে তৈরি করতে হয়। উদাহরণের ম্যাপের জায়গায় আপনার গেমের শুরুর ম্যাপটি বসান।

```text
/ecu:package-game Win64 Development --smoke /Game/Maps/Entry
```

[UE 5.9](../../COMPATIBILITY.md#repeat-the-unreal-check) · [--binary-only](../../skills/unreal-standards/references/plugin-packaging.md#binary-only-distribution)

<a name="agents"></a>

## এজেন্ট ও Unreal Engine-এর নিয়মাবলি

| ECU | কাজ |
| --- | --- |
| `ecu:ue-planner` | মডিউল, দায়িত্ব ও পরীক্ষার পরিকল্পনা করে |
| `ecu:ue-test-writer` | বাস্তবায়নের আগে স্বয়ংক্রিয় পরীক্ষা লেখে এবং শুধু তার জন্য নির্ধারিত পরীক্ষার ফাইলগুলো সম্পাদনা করে |
| `ecu:ue-build-resolver` | ন্যূনতম পরিবর্তনে বিল্ডের ত্রুটি ঠিক করে |
| `ecu:ue-cpp-reviewer` | কোড না বদলে C++ পর্যালোচনা করে। লেখক ছাড়া অন্য কেউ বর্তমান পরিবর্তনগুলো প্রয়োজনীয়তার সঙ্গে মিলিয়ে দেখলেই পর্যালোচনাটি স্বাধীন বলে গণ্য হয়। |

পোর্টেবল স্কিল ব্যবহারকারী ক্লায়েন্ট প্রতিটি ভূমিকার জন্য নির্দেশিকা পায়। সবার জন্য প্রযোজ্য `unreal-standards` ও `unreal-mcp` স্কিলে কোডের নিয়ম ও এডিটরের সঙ্গে সংযোগের পদ্ধতি আছে। গেমপ্লে কোড C++-এ লিখুন, Python কেবল এডিটরে ব্যবহার করুন এবং সিম্বলের নাম বদলানোর সময় Blueprint-এর রেফারেন্স অক্ষুণ্ণ রাখুন।

<a name="hooks"></a>

## হুক ও নিরাপত্তা

অনুমোদিত হুক সেশনের তথ্য যাচাই করে, স্বয়ংক্রিয়ভাবে তৈরি ফাইল ও ইঞ্জিনের ফোল্ডার সুরক্ষিত রাখে এবং `clang-format` দিয়ে C++ কোড সাজাতে পারে। ডিফল্টভাবে পোর্টেবল স্কিলে হুক থাকে না। ক্লায়েন্টের নিজস্ব ইন্টিগ্রেশন চালু করার আগে পর্যালোচনা করুন।

ব্যাকআপ রাখুন। Windows x64-এ সোর্স কোডসহ একটি প্লাগইন পুনরুদ্ধার করতে হলে আগে নিশ্চিত করুন যে পরিকল্পনাটি শুধু সেই প্লাগইনের জন্য প্রযোজ্য। পুরো বিল্ড টার্গেট পরিষ্কার করলে অন্য মডিউলেও প্রভাব পড়তে পারে। কাজ সহজ করতে কখনো প্রকল্পের `Binaries`, `Intermediate` বা `Saved` ফোল্ডার মুছবেন না।

[ঐচ্ছিক হুক](../installation.md#native-client-matrix) · [Win64 x64](../troubleshooting.md#recover-one-plugin-on-windows-x64)

<a name="settings"></a>

## সেটিংস ও টুল

| ECU | কাজ |
| --- | --- |
| `UE_ENGINE_DIR` | ইঞ্জিনের মূল ফোল্ডার, যার ভেতরে `Engine/` আছে |
| `ECU_IN_EDITOR=1` / `0` | স্বয়ংক্রিয় শনাক্তকরণের বদলে নিজে এডিটর মোড নির্বাচন |
| `ECU_OFFLINE=1` | অনলাইনে আপডেট পরীক্ষা বন্ধ করা |

বিল্ড চালানোর স্ক্রিপ্ট তৈরির আগে রিপোজিটরির মূল ফোল্ডার থেকে বিল্ডের পরিকল্পনা দেখে নিন। প্লাগইনের প্রাথমিক কাঠামো তৈরি, সংস্করণ যাচাই, মডিউল বিশ্লেষণ ও গ্রাফিক্যাল ইন্টারফেস ছাড়া পরীক্ষার জন্য স্ক্রিপ্টের তালিকা দেখুন।

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot"
```

[স্ক্রিপ্ট](../../README.md#helper-scripts) · [সামঞ্জস্য](../../COMPATIBILITY.md)

<a name="troubleshooting"></a>

## সমস্যা সমাধান

স্কিল খুঁজে না পেলে কোন প্রকল্প বা অ্যাকাউন্টের জন্য ইনস্টল করেছেন তা দেখুন, ক্লায়েন্ট পুনরায় চালু করুন ও হুকের অনুমতি যাচাই করুন। MCP সার্ভারে সংযোগ না হলে এডিটর, প্লাগইন ও কনফিগারেশন পরীক্ষা করুন। এডিটর পুনরায় চালু করার পর আবার সংযোগ দিন। অনুমোদন বাকি থাকলে আরেকবার চেষ্টা করার আগে ঠিক কোন কাজের অনুমতি চাওয়া হয়েছে তা দেখে নিন।

[সমস্যা সমাধানের নির্দেশিকা](../troubleshooting.md) · [Unreal MCP](../../README.md#connect-the-unreal-mcp)

<a name="faq"></a>

## সাধারণ প্রশ্ন

**ECU কি Blueprint তৈরি করে?**

হ্যাঁ। `/ecu:blueprint` ডিফল্টভাবে রিড-অনলি মোডে বিদ্যমান Blueprint পরীক্ষা করে। একটি Actor Blueprint তৈরি করতে বা বিদ্যমান একটির নির্দিষ্ট একটি অংশ সম্পাদনা করতে আলাদাভাবে স্পষ্ট অনুরোধ করতে হয়। লেখার আগে প্রিভিউ দেখে অনুমোদন দিতে হয়। তৈরির আগে ECU যাচাই করে যে ফোল্ডারটি আছে এবং তাতে লেখা যায়। `BP_` দিয়ে শুরু হওয়া অনুমোদিত নামটি হুবহু ব্যবহার করে। একই নাম আগে থেকে থাকলে ওভাররাইট না করে থামে। ECU বিদ্যমান রেফারেন্স অক্ষুণ্ণ রাখে, ডিফল্টভাবে গেমপ্লে লজিক C++-এ লেখে এবং Blueprint থেকে নতুন কোনো C++ ফাংশন বা প্রপার্টি ব্যবহারের সুযোগ যোগ করে না।

**Grok Build-এর জন্য কোন টার্গেট ব্যবহার করব?**

Grok Build এডিটর বা Cursor-এর জন্য `cursor` এবং টার্মিনালের জন্য `grok` ব্যবহার করুন।

**বিল্ডের ফলাফল কোথায় রাখা হয়?**

পরবর্তী সেশনে ইনপুট ও আউটপুট যাচাই শেষ না হওয়া পর্যন্ত `Saved/ECU/BuildResult.json` ফাইলটি রাখুন। ডিফল্ট বিল্ড প্রিভিউ কোনো ফলাফলের ফাইল বা লঞ্চার তৈরি করে না।

<a name="contribute"></a>

## অবদান ও সহায়তা

অনুবাদের সংশোধন `dev` শাখায় পাঠান। কমান্ড ও আইডি অপরিবর্তিত রাখুন। কোন ক্লায়েন্ট ব্যবহার করেছেন ও কোন ধাপ পরীক্ষা করেছেন তা জানান। রিপোর্ট থেকে ব্যক্তিগত ফাইলের পথ ও প্রকল্পের তথ্য সরিয়ে দিন। নিরাপত্তার দুর্বলতা ব্যক্তিগতভাবে জানান।

[অবদান রাখুন](../../CONTRIBUTING.md#your-first-pull-request) · [নিরাপত্তার দুর্বলতা জানান](../../SECURITY.md) · [GitHub Issues](https://github.com/mrbusysky/ecu/issues/new/choose)

MIT লাইসেন্সের অধীনে স্বাধীন প্রকল্প। Epic Games বা Anthropic-এর সঙ্গে এই প্রকল্পের কোনো প্রাতিষ্ঠানিক সম্পর্ক নেই। [MIT](../../LICENSE)
