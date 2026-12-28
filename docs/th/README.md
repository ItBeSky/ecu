<h1 align="center">
  <img src="../ecu-overview.svg" width="100%" alt="ECU สำหรับ Unreal Engine · การพัฒนาด้วย C++ การตรวจสอบ Blueprint แบบอ่านอย่างเดียว และการแก้ไขหรือสร้าง Actor Blueprint หลังได้รับอนุมัติ" />
</h1>

<p align="center" lang="th"><strong>วางแผน บิลด์ ทดสอบ และรีวิวปลั๊กอินกับโค้ดเกมเพลย์สำหรับ Unreal Engine 5.9 ร่วมกับเอเจนต์ AI ที่ช่วยเขียนโค้ดโดยใช้ C++ เป็นหลัก โดยค่าเริ่มต้น ECU จะวินิจฉัย Blueprint เกมเพลย์ที่มีอยู่แบบอ่านอย่างเดียว หากขอแยกต่างหากอย่างชัดเจนและอนุมัติหลังดูตัวอย่างแล้ว ECU จะแก้ไข Actor Blueprint ที่มีอยู่เฉพาะส่วนที่ระบุหนึ่งส่วน หรือสร้าง Actor Blueprint ใหม่เพียงหนึ่งรายการ ECU รองรับไคลเอนต์ 22 รายการ</strong></p>

<p align="center">
  <a href="../../README.md" lang="en">English</a> ·
  <a href="../zh-CN/README.md" lang="zh-CN">简体中文</a> ·
  <a href="../zh-TW/README.md" lang="zh-TW">繁體中文</a> ·
  <a href="../ja-JP/README.md" lang="ja-JP">日本語</a> ·
  <a href="../vi-VN/README.md" lang="vi-VN">Tiếng&nbsp;Việt</a> ·
  <a href="../ar/README.md" lang="ar">العربية</a> ·
  <a href="../bn/README.md" lang="bn">বাংলা</a> ·
  <a href="../ko-KR/README.md" lang="ko-KR">한국어</a> ·
  <strong lang="th">ไทย</strong><br />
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
  <a href="#support"><img src="https://img.shields.io/badge/Support-ECU-F0A133?logo=githubsponsors&amp;logoColor=white" alt="สนับสนุน ECU" /></a>
</p>

<a name="start"></a>

## เริ่มต้นใช้งาน

ใช้ Node.js 22 ขึ้นไปและ npm หากต้องการคอมไพล์ C++ ให้ติดตั้งชุดเครื่องมือสำหรับ Windows, macOS หรือ Linux ให้ตรงกับเวอร์ชันของ Unreal Engine ที่ใช้ คุณสามารถดูตัวอย่างการติดตั้งได้โดยไม่ต้องเปิดเอดิเตอร์

```sh
npx @mrbusysky/ecu@latest setup
```

เลือกไคลเอนต์ที่ต้องการและตรวจสอบตำแหน่งที่จะติดตั้งก่อนยืนยัน ทำตามขั้นตอนการลงทะเบียนที่ตัวติดตั้งแสดง จากนั้นเปิดไคลเอนต์ใหม่ ตรวจสอบเวอร์ชันและดูว่ามีปัญหาใดบ้างที่ระบบรายงาน

```sh
npx @mrbusysky/ecu@latest status --offline
```

[เอกสารอ้างอิงภาษาอังกฤษ](../../README.md) · [การติดตั้ง](../installation.md) · [ความเข้ากันได้](../../COMPATIBILITY.md) · [คู่มือแก้ปัญหา](../troubleshooting.md)

<a name="support"></a>

## พันธมิตรและผู้สนับสนุน

เงินสนับสนุนช่วยให้เราทดสอบความเข้ากันได้ของ ECU กับโปรเจกต์ Unreal ที่ใช้งานจริง หากต้องการแบ่งปันโปรเจกต์ตัวอย่างหรือช่วยทดสอบ โปรดแจ้งแพลตฟอร์ม เวอร์ชันเอนจิน และไคลเอนต์ที่คุณใช้ทาง Discord

[สนับสนุน ECU](../../SPONSORING.md) · [Patreon](https://www.patreon.com/cw/mrbusysky) · [Buy Me a Coffee](https://buymeacoffee.com/mrsky) · [Discord](https://discord.gg/p5sjzMGJkx)

[ไคลเอนต์ที่รองรับ](#clients) · [การติดตั้งและอัปเดต](#installation) · [เอดิเตอร์และ Unreal MCP](#mcp) · [สร้างปลั๊กอินตัวแรก](#first-plugin) · [เวิร์กโฟลว์](#workflows) · [บิลด์โปรเจกต์หรือปลั๊กอิน](#build) · [เอเจนต์และแนวทางพัฒนาใน Unreal](#agents) · [ฮุกและความปลอดภัย](#hooks) · [การตั้งค่าและเครื่องมือ](#settings) · [การแก้ปัญหา](#troubleshooting) · [คำถามที่พบบ่อย](#faq) · [การร่วมพัฒนาและการขอความช่วยเหลือ](#contribute)

<a name="clients"></a>

## ไคลเอนต์ที่รองรับ

| รูปแบบการเชื่อมต่อ | ไคลเอนต์และรหัสเป้าหมาย |
| --- | --- |
| ปลั๊กอินที่ ECU จัดการ | Claude Code (`claude`), Codex (`codex`), Antigravity (`antigravity`) |
| ชุดส่วนขยายเสริม | Kimi Code (`kimi`), Gemini CLI (`gemini`), CodeBuddy (`codebuddy`), Qoder (`qoder`) |
| ฮุกที่เลือกเปิดใช้ได้ | Grok Build editor / Cursor (`cursor`), OpenCode (`opencode`), GitHub Copilot (`copilot`), Grok Build terminal (`grok`), Qwen Code (`qwen`), Mistral Vibe (`mistral-vibe`), Hermes Agent (`hermes`), OpenClaw (`openclaw`), Kiro (`kiro`), Pi Coding Agent (`pi`) |
| เฉพาะสกิล | Zed (shared Agent Skills) (`zed`), JoyCode (`joycode`), AdaL (`adal`), Trae (`trae`), DeepSeek Harness (`deepseek`) |

เลือกวิธีติดตั้งเพียงวิธีเดียวต่อไคลเอนต์ ตัวช่วยติดตั้งจะแทนที่รายชื่อไคลเอนต์ที่เคยเลือกไว้ หากต้องการเพิ่ม Cursor และ OpenCode ในโปรเจกต์ปัจจุบันโดยคงไคลเอนต์เดิมไว้ ให้รันคำสั่งต่อไปนี้ที่โฟลเดอร์รากของโปรเจกต์เพื่อดูตัวอย่างการเปลี่ยนแปลง

```sh
npx @mrbusysky/ecu@latest install --target cursor,opencode --project . --dry-run
```

ตรวจสอบตัวอย่างก่อนนำ `--dry-run` ออก หากต้องการติดตั้งให้ใช้ได้กับทุกโปรเจกต์ในบัญชีผู้ใช้ ให้ละ `--project .` ตัวเลือก `--target all` ใช้เลือกปลั๊กอินทั้งสามที่ ECU จัดการ ส่วน `--target portable` ใช้เลือกไคลเอนต์ทั้ง 19 รายการที่รองรับสกิลแบบพกพา เปิดใช้ `--native` เฉพาะกับไคลเอนต์ที่รองรับในโปรเจกต์ที่เชื่อถือได้เท่านั้น ปลั๊กอินทั้งสามติดตั้งในระดับบัญชีผู้ใช้ ส่วนสกิลแบบพกพาเลือกติดตั้งได้ทั้งในระดับบัญชีผู้ใช้และระดับโปรเจกต์

<a name="installation"></a>

## การติดตั้งและอัปเดต

หากต้องการให้ ECU จัดการการติดตั้งจากสำเนาของที่เก็บโค้ด ให้เก็บสำเนานั้นไว้ในตำแหน่งถาวร ตรวจสอบตัวอย่างการเปลี่ยนแปลงก่อนรันคำสั่งสุดท้าย

```sh
git clone https://github.com/mrbusysky/ecu.git
cd ecu
node cli/ecu.mjs doctor --offline
node cli/ecu.mjs setup --target all --offline --dry-run
```

```sh
node cli/ecu.mjs setup
```

หากติดตั้งจากไฟล์แพ็กเกจในหน้า Releases ให้ตรวจสอบค่าแฮชกับไฟล์ `SHA256SUMS` ของรุ่นเดียวกันก่อนติดตั้ง การลงทะเบียนด้วยตนเองใช้มาร์เก็ตเพลส `ecu-local` ส่วนการติดตั้งที่ ECU จัดการใช้ `ecu-managed` โปรดทำตามคำแนะนำสำหรับไคลเอนต์ของคุณ

ค่าเริ่มต้นจะปิดการตรวจสอบอัปเดตอัตโนมัติ ดูตัวอย่างการอัปเดต สำรองไฟล์ที่แก้ไขเอง แล้วทำตามขั้นตอนเพื่อให้ไคลเอนต์โหลดข้อมูลใหม่ หากยังเห็นสกิลเวอร์ชันเก่า ให้ตรวจสอบว่ามีการติดตั้งซ้ำหรือไม่

[GitHub Releases](../installation.md#install-from-a-github-release) · [ecu-managed](../installation.md#update-a-managed-installation) · [ecu-local](../../README.md#manual-checkout) · [สกิลแบบพกพา](../installation.md#portable-skills) · [DeepSeek Harness](../installation.md#deepseek-harness) · [DeepSeek + OpenCode](../../README.md#deepseek-with-opencode)

จากโฟลเดอร์ ECU ให้ดูตัวอย่างการติดตั้ง[สกิลสำหรับโปรเจกต์ Unreal](../installation.md#unreal-project-skills) ใน `Skills/ECU/` ตรวจสอบพาธก่อนนำ `--dry-run` ออก การติดตั้งนี้แยกจากการติดตั้งในไคลเอนต์

```sh
node cli/ecu.mjs install --unreal --project "path/to/project" --offline --dry-run
```

<a name="mcp"></a>

## เอดิเตอร์และ Unreal MCP

เปิดใช้ Unreal MCP และชุดเครื่องมือที่จำเป็นในเอดิเตอร์ โดยจะเปิดใช้ All Toolsets หรือไม่ก็ได้ แล้วเลือกไคลเอนต์ที่อัปเดตเป็นเวอร์ชันล่าสุดใน Unreal Assistant แผงนี้จะเชื่อมต่อไคลเอนต์กับเอดิเตอร์โดยอัตโนมัติ Unreal MCP ไม่มีระบบยืนยันตัวตน จึงควรจำกัดการเข้าถึงไว้เฉพาะเครื่องนี้ผ่าน 127.0.0.1 เท่านั้น ให้เซสชันหลักเพียงเซสชันเดียวเรียกใช้ MCP ทีละคำขอ และใช้รายการเครื่องมือที่ค้นพบแล้วซ้ำตราบใดที่การเชื่อมต่อเดิมยังใช้งานได้

ใช้เครื่องมือที่เรียกได้โดยตรงก่อน ในโหมดค้นหาให้เรียก `list_toolsets` เฉพาะเมื่อจำเป็น แม้จะไม่พบเครื่องมือนี้ ตัวแก้ไขก็อาจยังเปิดอยู่

- **Edit → Plugins → Unreal MCP**
- **Edit → Editor Preferences → Unreal Assistant**

หากใช้เทอร์มินัล ให้ตั้งค่าการเชื่อมต่อครั้งเดียวต่อโปรเจกต์ จากนั้นเริ่มเอเจนต์ในโฟลเดอร์ที่มีไฟล์ `.uproject` สำหรับ Claude Code หรือ Codex ให้รันคำสั่งตั้งค่าของไคลเอนต์นั้นในคอนโซลของเอดิเตอร์

| ไคลเอนต์ | Unreal Engine |
| --- | --- |
| Claude Code | `ModelContextProtocol.GenerateClientConfig ClaudeCode` → `.mcp.json` |
| Codex | `ModelContextProtocol.GenerateClientConfig Codex` → `.codex/config.toml` |
| Antigravity | Manage MCP Servers → View raw config |

ระบบจะสร้างไฟล์ `.codex/config.toml` สำหรับ Codex เฉพาะเมื่อยังไม่มีไฟล์นี้ ให้เก็บการตั้งค่าเดิมไว้ สำหรับ Antigravity ให้เพิ่มรายการต่อไปนี้ภายใต้ `mcpServers` ในหน้าที่ให้แก้ไขไฟล์การตั้งค่าโดยตรง

```text
"unreal-mcp": { "serverUrl": "http://127.0.0.1:8000/mcp" }
```

### ตรวจสอบการตั้งค่า

| ไคลเอนต์ | วินิจฉัยปัญหา | วางแผน |
| --- | --- | --- |
| Claude Code | `/ecu:doctor` | `/ecu:plan` |
| Codex | `$ecu:doctor` | `$ecu:plan` |
| Antigravity | `/ecu-doctor` | `/ecu-plan` |
| สกิลแบบพกพา | `ecu-doctor` | `ecu-plan` |

หากใช้สกิลแบบพกพา ให้ระบุชื่อสกิลที่ต้องการให้ไคลเอนต์เรียกใช้ คำสั่งวินิจฉัยจะตรวจสอบโปรเจกต์ เอนจิน ชุดเครื่องมือ และ MCP ใน Codex ให้ตรวจสอบฮุกใน `/hooks` อนุญาตเฉพาะฮุกที่เชื่อถือได้ แล้วติดตั้งเอเจนต์ด้วย `$ecu:install-agents` ใน Claude Code ให้ใช้ `/ecu:install-rules` เพื่อติดตั้งกฎ

<a name="first-plugin"></a>

## สร้างปลั๊กอินตัวแรก

**ตัวอย่างคำขอ**

> `/ecu:new-editor-plugin OrbitCheck` เพิ่มรายการในเมนู Tools เพื่อแสดงเท็กซ์เจอร์ที่ไม่มีแมททีเรียลใดใช้งาน ระบุไฟล์ที่จะแก้ไขและแผนการทดสอบให้ดูก่อน แล้วรอให้ฉันอนุมัติจึงจะเริ่มแก้ไข

ตรวจสอบโครงสร้างโมดูล การพึ่งพาระหว่างโมดูล และชื่อที่อาจซ้ำกัน หลังจากอนุมัติแผนแล้ว ให้เขียนการทดสอบอัตโนมัติที่ยังไม่ผ่านเมื่อไม่มีฟีเจอร์นี้ จากนั้นพัฒนาฟีเจอร์และตรวจสอบว่าโหลดปลั๊กอินได้ เมนูทำงาน และการทดสอบผ่าน ตรวจทานส่วนต่างของโค้ดก่อนคอมมิต

<a name="workflows"></a>

## เวิร์กโฟลว์

เวิร์กโฟลว์ทั้ง 43 รายการด้านล่างใช้รูปแบบคำสั่งของ Claude Code ให้แทนที่คำนำหน้า `/ecu:` ด้วย `$ecu:` สำหรับ Codex, `/ecu-` สำหรับ Antigravity หรือ `ecu-` สำหรับสกิลแบบพกพา เมื่อต้องการบิลด์ แพ็กเกจเกม หรือตรวจสอบแมททีเรียล ให้เรียกคำสั่งนั้นโดยตรง

| คำสั่ง | การใช้งาน |
| --- | --- |
| `/ecu:doctor [folder]` | ตรวจสอบ Node.js โปรเจกต์ เอนจิน ชุดเครื่องมือ Unreal MCP และการตั้งค่าในเครื่อง พร้อมเสนอวิธีแก้ปัญหา |
| `/ecu:plan <what>` | ตรวจสอบคำขอ วางแผนโครงสร้างโมดูลและการทดสอบ แล้วบันทึกแผนเพื่อรออนุมัติ |
| `/ecu:new-editor-plugin <Name> [what]` | ดูตัวอย่างโครงสร้างปลั๊กอินแบบ Editor, Runtime หรือทั้งสองแบบรวมกัน จากนั้นสร้าง บิลด์ ทดสอบ และรีวิว |
| `/ecu:add-module <plugin> <Name> [Type] [LoadingPhase]` | ดูตัวอย่างก่อนเพิ่มโมดูล Editor หรือ Runtime แล้วอัปเดตไฟล์คำอธิบายปลั๊กอิน |
| `/ecu:add-menu-button <where> <label>` | เพิ่มคำสั่งในเมนู Tools แถบเครื่องมือ หรือเมนูคลิกขวาใน Content Browser |
| `/ecu:add-editor-tab <Name>` | สร้างแท็บ Slate ที่ยึดกับหน้าต่างได้ พร้อมรายการเมนูสำหรับเปิดแท็บ |
| `/ecu:details-panel-customization-and-review <Type>` | ตรวจสอบว่าข้อมูลกำกับของ UPROPERTY เพียงพอหรือไม่ ก่อนปรับแต่งหรือตรวจทานแผง Details |
| `/ecu:details-panel-customization <Type>` | ชื่อเดิมของ `details-panel-customization-and-review` ใช้เมื่อระบุชื่อนี้โดยตรงเท่านั้น |
| `/ecu:add-details-customization <Type>` | ชื่อเดิมของ `details-panel-customization-and-review` ใช้เมื่อระบุชื่อนี้โดยตรงเท่านั้น |
| `/ecu:add-settings-page <what>` | เพิ่มการตั้งค่าส่วนตัวใน Editor Preferences หรือค่าเริ่มต้นที่ใช้ร่วมกันใน Project Settings |
| `/ecu:add-asset-type <Name>` | กำหนดประเภทแอสเซ็ต คลาสสำหรับสร้างแอสเซ็ต และคำนำหน้าชื่อ |
| `/ecu:add-commandlet <Name>` | สร้างงานประมวลผลแบบกลุ่มโดยไม่มีส่วนติดต่อผู้ใช้ ค่าเริ่มต้นจะแสดงตัวอย่างเท่านั้น |
| `/ecu:add-mcp-toolset <what>` | เปิดให้เอเจนต์เรียกใช้ฟังก์ชันของปลั๊กอินผ่าน Unreal MCP |
| `/ecu:add-replicated-feature <what>` | เพิ่มการซิงก์ข้อมูลเกมผ่านระบบ Replication ตรวจสอบคำขอของไคลเอนต์ทุกครั้งที่ฝั่งเซิร์ฟเวอร์ และทดสอบกับผู้เล่นหลายคน |
| `/ecu:add-online-service <feature> [service]` | รองรับการเข้าสู่ระบบ เซสชัน เพื่อน ความสำเร็จ ตารางคะแนน หรือการบันทึกข้อมูลบนคลาวด์ผ่าน Online Subsystem โดยขออนุมัติก่อนเพิ่มบริการ |
| `/ecu:add-dedicated-server [platform]` | ตรวจสอบว่ารองรับการบิลด์เซิร์ฟเวอร์หรือไม่ วางแผนเป้าหมาย Server และแยกโค้ดสำหรับเซิร์ฟเวอร์เฉพาะบน Windows และ Linux |
| `/ecu:add-backend-service <feature> [provider]` | กำหนดผู้รับผิดชอบข้อมูลที่จัดเก็บถาวร เปรียบเทียบผู้ให้บริการ แยกส่วนเชื่อมต่อ และวางแผนทดสอบแบบออฟไลน์ |
| `/ecu:editor-script <task> [folder]` | ดูตัวอย่างงาน Python แบบกลุ่มที่ทำงานเฉพาะในเอดิเตอร์ ตรวจหาข้อขัดแย้ง และตรวจสอบผลการเปลี่ยนแปลงที่อนุมัติแล้ว |
| `/ecu:blueprint [object-path] <question>` | วินิจฉัย Blueprint ที่มีอยู่แบบอ่านอย่างเดียวโดยค่าเริ่มต้น เมื่อมีคำขอแยกต่างหากอย่างชัดเจนและได้รับอนุมัติหลังแสดงตัวอย่าง จะแก้ไข Actor Blueprint ที่มีอยู่เฉพาะส่วนที่ระบุหนึ่งส่วน หรือสร้าง Actor Blueprint หนึ่งรายการในโฟลเดอร์ที่ตรวจสอบแล้ว โดยใช้ชื่อที่ขึ้นต้นด้วย `BP_` ตรงตามที่อนุมัติและไม่เขียนทับแอสเซ็ตเดิม ใช้ C++ เป็นหลักสำหรับเกมเพลย์และไม่เปิดให้ Blueprint เข้าถึง API ของ C++ เพิ่มเติม |
| `/ecu:review-blueprint-creation <question>` | ตรวจสอบชื่อ ตำแหน่งปลายทาง และเงื่อนไขการบันทึก Actor Blueprint จากข้อมูลที่ให้มา |
| `/ecu:trace-blueprint-branches <question>` | ติดตามการแยกสาขาใน Blueprint และเปรียบเทียบค่าของแต่ละอินสแตนซ์จากข้อมูลที่ให้มา |
| `/ecu:review-blueprint-undo-redo <question>` | ตรวจสอบผลการเลิกทำและทำซ้ำใน Blueprint ก่อนและหลังคอมไพล์จากบันทึกที่ให้มาเท่านั้น โดยไม่เปลี่ยนสถานะของเอดิเตอร์ |
| `/ecu:diagnose-missing-assets [asset path] <question>` | ติดตามแอสเซ็ตที่หายไปหรือโหลดไม่ถูกต้อง ตั้งแต่จุดอ้างอิงต้นทางจนถึงจุดที่ใช้งานขณะรันเกม โดยไม่แก้ไขโปรเจกต์ |
| `/ecu:diagnose-packaging-failure <question>` | ระบุขั้นตอนที่ล้มเหลวและข้อผิดพลาดแรกที่แก้ไขได้จากบันทึก UAT และ Cook ที่ให้มา โดยไม่เริ่มแพ็กเกจใหม่ |
| `/ecu:review-game-features <question>` | ใช้เฉพาะบันทึกที่ให้มาเพื่อตรวจสอบการพึ่งพาโมดูลของปลั๊กอิน Game Feature ที่เลือกใช้ได้ รวมถึงการเพิ่มและนำคอมโพเนนต์ออก โดยไม่แก้ไขโปรเจกต์ |
| `/ecu:review-level-switches <question>` | เปรียบเทียบค่าปัจจุบันกับค่าที่บันทึกไว้ และระบุการเปลี่ยนแปลงที่ยังไม่ได้บันทึกซึ่งอาจสูญหายเมื่อสลับเลเวล โหลดเลเวลซ้ำ หรือสร้างเลเวลใหม่ โดยไม่เปลี่ยนสถานะของเอดิเตอร์ |
| `/ecu:trace-ability <question>` | ใช้ข้อมูลที่บันทึกไว้เพื่อตรวจหาปัญหาเกี่ยวกับการมอบและการใช้สกิลใน GAS ทรัพยากรที่ใช้ คูลดาวน์ และการคาดการณ์ฝั่งไคลเอนต์ โดยไม่เรียกใช้สกิลหรือเปลี่ยนสถานะเกม |
| `/ecu:trace-mass-smart-objects <question>` | ใช้เฉพาะบันทึกที่ให้มาเพื่อตรวจสอบการอัปเดตข้อมูลโดยตัวประมวลผล Mass Entity การซิงค์ข้อมูลจาก Mass ไปยัง Actor และการจองสล็อตของ Smart Object โดยไม่แก้ไขโปรเจกต์ |
| `/ecu:trace-pcg <question>` | ใช้เฉพาะบันทึกที่คุณให้มาเพื่อวินิจฉัยปัญหาผลลัพธ์ของกราฟ PCG ใน Unreal ที่ขาดหาย ไม่สอดคล้องกัน หรือสร้างได้ช้าในแต่ละเซลล์ โดยไม่สร้างผลลัพธ์ใหม่ |
| `/ecu:check-generated-layout <question>` | ใช้เฉพาะบันทึกที่คุณให้มาเพื่อแยกตรวจสอบว่าสร้างเลย์เอาต์ของเลเวลซ้ำได้เหมือนเดิมหรือไม่ และมีเส้นทางไปถึงทางออกที่จำเป็นทุกจุดหรือไม่ โดยไม่เรียกใช้ตัวสร้างเลเวลซ้ำ |
| `/ecu:trace-animation <question>` | ใช้เฉพาะกราฟหรือบันทึกท่าทางที่คุณให้มาเพื่อหาสาเหตุที่กระดูกเป้าหมายไม่ขยับแม้กำลังเล่นมอนทาจ โดยไม่ขอข้อมูลหรือส่งออกกราฟจากตัวแก้ไข |
| `/ecu:inspect-material-shaders <question>` | ใช้เฉพาะบันทึกที่คุณให้มาเพื่อตรวจสอบแมททีเรียลที่ผูกกับเมช การแทนค่าพารามิเตอร์ และการเชื่อมต่อในกราฟ แยกสถิติเชดเดอร์ออกจากเวลาประมวลผลของ GPU ที่วัดได้จริง โดยไม่เปลี่ยนแปลงตัวแก้ไขหรือภาพตัวอย่างที่ยังไม่ได้บันทึก |
| `/ecu:trace-gameplay-ui <question>` | ตรวจสอบโฟกัส เส้นทางของอินพุต การเรียกคอลแบ็กซ้ำ และค่าที่แสดงผิดใน UMG, Slate และ CommonUI โดยไม่เปลี่ยนแปลงเกมหรือตัวแก้ไข |
| `/ecu:fab <question>` | ค้นหาสินค้าและผู้ขายบน Fab รวมถึงแอสเซ็ตในคลังของคุณ เปรียบเทียบราคาตามประเภทใบอนุญาตและความเข้ากันได้ พร้อมอธิบายสถานะการนำเข้าจากข้อมูลที่บันทึกไว้โดยไม่ดาวน์โหลดไฟล์ เมื่อขอนำเข้าเนื้อหาที่ระบุ ECU จะแสดงรายละเอียดและรอให้คุณอนุมัติก่อนดาวน์โหลด |
| `/ecu:fix-crash <symptom or report>` | ตรวจสอบว่ารายงานการแครชตรงกับบิลด์ ทำให้เกิดปัญหาซ้ำ แล้วตรวจสอบผลการแก้ไข |
| `/ecu:profile <scenario and metric>` | วัดประสิทธิภาพซ้ำในเงื่อนไขเดียวกัน เปรียบเทียบผล และระบุจุดที่ยังสรุปไม่ได้ |
| `/ecu:upgrade-engine <current> to <target>` | ประเมินความเข้ากันได้ การบิลด์แต่ละเป้าหมาย และแผนกู้คืนก่อนอัปเกรดเอนจิน โดยยังไม่แก้ไขไฟล์ |
| `/ecu:build [--project <path>] [--target <name>] [--plugin <name>] [--mode <operation>] [--package] [--no-reopen]` | เลือกโปรเจกต์และเป้าหมายเพื่อบิลด์หรือเตรียมสคริปต์เริ่มบิลด์ พร้อมตัวเลือกสร้างแพ็กเกจปลั๊กอินจากสำเนาแยก |
| `/ecu:validate-content <scope>` | ใช้ตัวตรวจสอบ C++ ที่มีอยู่ตรวจแอสเซ็ตและระบุจุดที่ยังไม่ครอบคลุม |
| `/ecu:package-game Win64 Development [--smoke <map>]` | สร้างแพ็กเกจเกมในโฟลเดอร์ใหม่และเลือกทดสอบแผนที่เริ่มต้นได้ |
| `/ecu:test [filter]` | รันการทดสอบอัตโนมัติในเอดิเตอร์หรือแบบไม่มีหน้าต่าง แล้วรายงานผลแต่ละรายการ |
| `/ecu:review [base or files]` | รีวิวการเปลี่ยนแปลงโดยอิสระ แยกระดับความรุนแรง และตรวจซ้ำจนไม่เหลือปัญหาระดับ CRITICAL หรือ HIGH |
| `/ecu:fix-bug <what goes wrong>` | เขียนการทดสอบเพื่อทำให้เกิดบั๊กซ้ำ แก้ไขเฉพาะจุด แล้วตรวจสอบผล |
| `/ecu:refactor <what>` | ปรับโครงสร้างโค้ดทีละขั้นโดยคงพฤติกรรมเดิม ทดสอบทุกขั้น และใช้ CoreRedirects เมื่อเปลี่ยนชื่อ |
| `/ecu:refactor-clean [scope]` | แสดงหลักฐานว่าโค้ดหรือไฟล์ใดไม่ได้ใช้งาน แล้วลบเฉพาะรายการที่ได้รับอนุมัติ |

### ใช้บันทึกจาก Unreal เพื่อวินิจฉัยปัญหา

ระบุเวลาที่เกิดปัญหาและสิ่งที่กำลังทำในขณะนั้น พร้อมแนบล็อก พาธของแอสเซ็ต หรือข้อมูลที่เก็บได้จากการวัดผล

- เมื่อนำเข้าจาก [Fab](../../skills/unreal-mcp/references/fab-install.md) ให้ระบุชื่อเนื้อหาที่คุณเป็นเจ้าของอยู่แล้วหรือรับได้ฟรีเท่านั้น ยืนยันโปรเจกต์ปลายทางและรูปแบบไฟล์ แล้วอนุมัติรายละเอียดการนำเข้าในหน้าตัวอย่างก่อนดาวน์โหลด เมื่อเอดิเตอร์นำเข้าเสร็จ ให้ตรวจสอบผลและอนุมัติการบันทึกแยกต่างหาก โดยระบุเฉพาะแพ็กเกจใหม่จากการนำเข้าครั้งนี้ที่ยังไม่ได้บันทึก ห้ามบันทึกทั้งหมดพร้อมกัน
- ใช้ `fix-bug` เปรียบเทียบการตั้งค่าการตอบสนองต่อการชนและเหตุการณ์ซ้อนทับของ [Chaos](../../skills/unreal-standards/references/physics-collision.md) ในคอมโพเนนต์ทั้งสอง ก่อนสลับแผนที่ให้ตรวจสอบเซลล์ของ [World Partition](../../skills/unreal-standards/references/world-partition.md), Data Layers และแพ็กเกจ Actor ภายนอกของ OFPA
- เมื่อใช้ `fix-bug` ตรวจสอบ Landscape ให้แยกตรวจพื้นที่ที่ [RVT](../../skills/unreal-standards/references/landscape-foliage.md#ground-and-grass) ครอบคลุมกับแอสเซ็ตที่แซมเพลอร์อ้างอิงจริง แยกพืชที่วางเองออกจากพืชที่สร้างด้วย PCG และตรวจสอบการผูก [Groom](../../skills/unreal-standards/references/landscape-foliage.md#groom-binding-and-visibility) กับเมช รวมถึง LOD ที่ใช้อยู่
- เปรียบเทียบน้ำหนักของเลเยอร์ที่ระบายสีกับมาสก์หญ้า หากใบไม้ไม่ไหวตามลม ให้ตรวจสอบระยะที่ปิด [WPO](../../skills/unreal-standards/references/landscape-foliage.md#surviving-instances-and-wind)
- ใช้ `fix-bug` เทียบการผูกออบเจ็กต์และจังหวะตัดสลับกล้องใน [Sequencer](../../skills/unreal-standards/references/sequencer.md) กับผลลัพธ์จาก Movie Render Graph หลังตัวละครเกิดใหม่ ให้ใช้ `trace-gameplay-ui` ตรวจสอบเส้นทางอินพุตของ [CommonUI](../../skills/unreal-standards/references/gameplay-ui.md) และการลงทะเบียนรับการแจ้งเตือนใน MVVM
- `trace-animation` ตรวจสอบ [IK Retargeter](../../skills/unreal-standards/references/animation-rigging.md) และ Control Rig จากบันทึกที่ให้มาเท่านั้น โดยไม่อ่านข้อมูลริกจากเอดิเตอร์ที่กำลังทำงาน
- เมื่อใช้ `plan` ออกแบบเสียง ให้ประเมินระบบจำลองการบดบังเสียงที่มีในเอนจินก่อน หากต้องจำลองเส้นทางที่เสียงเดินทางโดยอ้อมด้วย จึงค่อยนำ [Vercidium Audio](../../skills/plan/SKILL.md) มาเปรียบเทียบ
- ส่งข้อมูลที่เก็บภายใต้เงื่อนไขเดียวกันให้ `profile` เพื่อประเมินภาระการเรนเดอร์ของ [Nanite](../../skills/unreal-standards/references/rendering-lighting.md), Lumen และ MegaLights แยกจากผลที่เห็นบนหน้าจอ
- สำหรับแมททีเรียล [`editor-script`](../../skills/editor-script/SKILL.md) จะตรวจเฉพาะข้อเสนอการจัดวางโหนดหรือการแทนค่าพารามิเตอร์สเกลาร์ โดยไม่เขียนข้อมูลลงในแมททีเรียล หากมีตัวอย่างที่ยังไม่ได้บันทึกหรือยังไม่ได้ตรวจสอบแม้แต่รายการเดียว งานทั้งชุดจะหยุด
- ใช้ `review` ตรวจสอบการนำเมชกลับมาใช้ซ้ำ การใช้ผลลัพธ์ที่ล้าสมัย และการตั้งค่าการชนใน [Geometry Scripting](../../skills/unreal-standards/references/geometry-script.md)
- ตรวจสอบเฉพาะปลั๊กอินที่ระบุให้เปิดใช้โดยตรง ใน UE 5.9 สถานะของ [Mutable](../../skills/unreal-standards/references/opt-in-plugins.md) คือ Production ส่วน Mover, GameplayCameras, UnrealCanvas และ InputToolset มีสถานะ Experimental ต้องตรวจสอบแยกต่างหากว่าปลั๊กอินเหล่านี้พร้อมใช้งานขณะรันเกมหรือไม่
- ใช้ `validate-content` ตรวจสอบการเชื่อมโยงในบทสนทนา เควสต์ และ [StateTree](../../skills/unreal-standards/references/build-and-test.md#cross-asset-references) จากบันทึกที่ให้มา ใช้ [`check-evidence.mjs`](../../skills/unreal-standards/references/blueprints.md#review-a-headless-compile) ตรวจสอบรายการ Blueprint ที่มีพาธซึ่งได้รับอนุมัติแล้ว 1–32 พาธโดยไม่ต้องคอมไพล์
- `package-game` ใช้ Development เป็นค่าเริ่มต้น หากต้องการ `Win64 Shipping` ให้ระบุให้ชัดเจน ตรวจสอบไฟล์ยืนยันการบิลด์ของเป้าหมาย Game ในครั้งนั้นแยกจากบันทึกการเริ่มเกม
- เมื่อตรวจสอบโหมดผู้เล่นหลายคน ให้ส่งบันทึกแยกกันสำหรับโพรเซสเซิร์ฟเวอร์ 1 โพรเซสและโพรเซสไคลเอนต์ 2 โพรเซส พร้อมหมายเลขพอร์ตเกมที่เซิร์ฟเวอร์ผูกไว้จริง

ดู[ขอบเขตการตรวจสอบใน Unreal](../../COMPATIBILITY.md#unreal-validation) และ[วิธีแก้ปัญหาเมื่อ Codex แสดงรายชื่อสกิลแต่ไม่สามารถอ่านสกิลได้บน Windows](../troubleshooting.md#codex-lists-a-skill-but-cannot-read-it-on-windows)

<a name="build"></a>

## บิลด์โปรเจกต์หรือปลั๊กอิน

การแก้ไขบางอย่างภายในฟังก์ชันทำได้ด้วย Live Coding ให้ปิดเอดิเตอร์ก่อนบิลด์เมื่อแก้ไขไฟล์เฮดเดอร์ การประกาศที่เกี่ยวข้องกับระบบรีเฟลกชัน `Build.cs` หรือ `.uplugin` รวมถึงเมื่อเพิ่มโมดูลหรือปลั๊กอินใหม่ ก่อนคอมไพล์ปลั๊กอินที่อัปเดต ให้บันทึกค่า `Version` และ `VersionName` ในไฟล์คำอธิบายปลั๊กอิน แล้วตรวจสอบเวอร์ชันที่แสดงในแผง Plugins

เมื่อปิดเอดิเตอร์ เซสชันในแผงจะสิ้นสุดลง ให้บันทึกงาน ตรวจสอบเป้าหมาย ปิดเอดิเตอร์ด้วยตนเอง แล้วรันสคริปต์เริ่มบิลด์ที่เตรียมไว้ เปิดโปรเจกต์อีกครั้งเพื่อตรวจสอบผล การเตรียมสคริปต์เพียงอย่างเดียวจะยังไม่เริ่มคอมไพล์

| OS | `Saved/ECU/` |
| --- | --- |
| Windows | `ECUBuild.bat` |
| macOS | `ECUBuild.command` |
| Linux | `ECUBuild.sh` |

หากทำงานผ่านเทอร์มินัล ระบบจะขอให้คุณยืนยันก่อนปิดเอดิเตอร์ ใช้ `--no-reopen` หากไม่ต้องการให้เปิดเอดิเตอร์อีกครั้งหลังบิลด์ เปลี่ยนชื่อเป้าหมายและพาธในตัวอย่างให้ตรงกับโปรเจกต์จริง

| การใช้งาน | คำสั่ง |
| --- | --- |
| สร้างไฟล์โปรเจกต์สำหรับ IDE ใหม่โดยไม่คอมไพล์ | `/ecu:build --mode regenerate` |
| สร้างไฟล์โปรเจกต์ใหม่แล้วคอมไพล์ | `/ecu:build --target PilotEditor --mode regenerate-build` |

### ตรวจสอบบิลด์เดิมหลังเปิดเอดิเตอร์ครั้งแรก

รันคำสั่งนี้จากโฟลเดอร์รากของสำเนา ECU โดยใช้ตัวเลือกเดิมที่ใช้บิลด์ การตรวจสอบสถานะจะไม่เริ่มบิลด์หรือเขียนไฟล์ลงใน `Saved/ECU/` หากผลเป็น `stale` ให้ตรวจสอบสิ่งที่เปลี่ยนไปก่อนตัดสินใจบิลด์เฉพาะส่วนที่เปลี่ยนแปลง

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot" --status
```

### การสร้างแพ็กเกจ

โดยปกติแพ็กเกจปลั๊กอินจะรวมซอร์สโค้ดไว้ด้วย คำสั่งที่สองสร้างแพ็กเกจไบนารีที่คอมไพล์ไว้ล่วงหน้าสำหรับแพลตฟอร์มเดสก์ท็อปที่ใช้อยู่ ให้ทดสอบในโปรเจกต์ใหม่ที่ใช้เอนจินบิลด์เดียวกัน เก็บแพ็กเกจไว้ครบทั้งชุด รวมถึง `Source/` ที่เก็บไฟล์เฮดเดอร์สาธารณะและกฎของโมดูล และ `Intermediate/` ที่เก็บไฟล์ที่ลิงเกอร์ต้องใช้

```text
/ecu:build --plugin OrbitCheck --package
/ecu:build --plugin OrbitCheck --package --binary-only
```

การสร้างแพ็กเกจเกมเป็นอีกขั้นตอนหนึ่ง ให้เปลี่ยนแผนที่ในตัวอย่างเป็นแผนที่เริ่มต้นของเกม

```text
/ecu:package-game Win64 Development --smoke /Game/Maps/Entry
```

[UE 5.9](../../COMPATIBILITY.md#repeat-the-unreal-check) · [--binary-only](../../skills/unreal-standards/references/plugin-packaging.md#binary-only-distribution)

<a name="agents"></a>

## เอเจนต์และแนวทางพัฒนาใน Unreal

| ECU | การใช้งาน |
| --- | --- |
| `ecu:ue-planner` | ออกแบบโมดูล แบ่งหน้าที่ และวางแผนการทดสอบ |
| `ecu:ue-test-writer` | เขียนการทดสอบอัตโนมัติก่อนพัฒนาฟีเจอร์ |
| `ecu:ue-build-resolver` | แก้ปัญหาบิลด์ไม่ผ่านโดยเปลี่ยนโค้ดให้น้อยที่สุด |
| `ecu:ue-cpp-reviewer` | รีวิว C++ โดยอิสระและไม่แก้ไขไฟล์ |

ไคลเอนต์ที่ใช้สกิลแบบพกพาจะได้รับคู่มือแยกตามบทบาท สกิลที่ใช้ร่วมกันคือ `unreal-standards` สำหรับแนวทางการพัฒนา และ `unreal-mcp` สำหรับการเชื่อมต่อกับเอดิเตอร์ เขียนเกมเพลย์ด้วย C++ ใช้ Python เฉพาะในเอดิเตอร์ และรักษาการอ้างอิงจาก Blueprint เมื่อเปลี่ยนชื่อสัญลักษณ์ โมดูล Runtime ต้องไม่พึ่งพาโมดูล Editor ให้ระบุโมดูลที่ต้องใช้ใน Build.cs ของแต่ละโมดูล และยกเลิกการลงทะเบียนเมื่อปิดโมดูล

<a name="hooks"></a>

## ฮุกและความปลอดภัย

ฮุกที่คุณอนุญาตจะตรวจสอบบริบทของเซสชัน ป้องกันการแก้ไขไฟล์ที่ระบบสร้างและโฟลเดอร์เอนจิน และจัดรูปแบบโค้ด C++ ด้วย `clang-format` ได้ สกิลแบบพกพาไม่มีฮุกตามค่าเริ่มต้น ตรวจสอบส่วนเชื่อมต่อแบบเนทีฟก่อนเปิดใช้งาน

สำรองข้อมูลก่อนเสมอ หากต้องการกู้คืนปลั๊กอินที่มีซอร์สโค้ดเพียงตัวเดียวบน Windows x64 ให้ตรวจสอบตัวอย่างการกู้คืนว่าครอบคลุมเฉพาะปลั๊กอินนั้น การล้างไฟล์บิลด์ของทั้งเป้าหมายอาจกระทบโมดูลอื่น อย่าลบโฟลเดอร์ `Binaries`, `Intermediate` หรือ `Saved` ของโปรเจกต์เพื่อข้ามขั้นตอน

[ฮุกที่เลือกเปิดใช้ได้](../installation.md#native-client-matrix) · [Win64 x64](../troubleshooting.md#recover-one-plugin-on-windows-x64)

<a name="settings"></a>

## การตั้งค่าและเครื่องมือ

| ECU | การใช้งาน |
| --- | --- |
| `UE_ENGINE_DIR` | โฟลเดอร์รากของเอนจินที่มี `Engine/` อยู่ภายใน |
| `ECU_IN_EDITOR=1` / `0` | กำหนดเองว่ากำลังทำงานในเอดิเตอร์หรือไม่ แทนการตรวจหาอัตโนมัติ |
| `ECU_OFFLINE=1` | ปิดการตรวจสอบอัปเดตจากระยะไกล |

ดูตัวอย่างการบิลด์จากโฟลเดอร์รากของที่เก็บโค้ดก่อนเตรียมสคริปต์เริ่มบิลด์ ดูรายการสคริปต์สำหรับสร้างโครงโปรเจกต์ ตรวจสอบเวอร์ชัน วิเคราะห์โมดูล และรันการทดสอบแบบไม่มีหน้าต่าง

```sh
node scripts/build-project.mjs --project "C:/Projects/Pilot"
```

[รายการสคริปต์](../../README.md#helper-scripts) · [ความเข้ากันได้](../../COMPATIBILITY.md)

<a name="troubleshooting"></a>

## การแก้ปัญหา

หากไม่พบสกิล ให้ตรวจสอบขอบเขตการติดตั้ง เปิดไคลเอนต์ใหม่ แล้วตรวจว่าได้อนุญาตให้ฮุกทำงานแล้ว หากเชื่อมต่อเซิร์ฟเวอร์ MCP ไม่ได้ ให้ตรวจสอบเอดิเตอร์ ปลั๊กอิน และการตั้งค่า จากนั้นเชื่อมต่อใหม่หลังเปิดเอดิเตอร์อีกครั้ง หากระบบรออนุมัติ ให้ตรวจสอบว่าระบบขอทำอะไรให้แน่ใจก่อนลองอีกครั้ง

[คู่มือแก้ปัญหา](../troubleshooting.md) · [Unreal MCP](../../README.md#connect-the-unreal-mcp)

<a name="faq"></a>

## คำถามที่พบบ่อย

**ECU สร้าง Blueprint หรือไม่?**

ได้ หากต้องการสร้าง Actor Blueprint หนึ่งรายการ ให้ขออย่างชัดเจนแยกจากการวินิจฉัย ตรวจสอบโฟลเดอร์ ชื่อ คลาสแม่ และกราฟในตัวอย่างก่อนอนุมัติการสร้าง ECU จะตรวจสอบว่าโฟลเดอร์มีอยู่และเขียนได้ แล้วใช้ชื่อที่ขึ้นต้นด้วย `BP_` ตรงตามที่อนุมัติ หากชื่อซ้ำจะหยุดโดยไม่เขียนทับแอสเซ็ตเดิม โดยค่าเริ่มต้น `/ecu:blueprint` จะวินิจฉัยแบบอ่านอย่างเดียว การแก้ไข Actor Blueprint ที่มีอยู่ทำได้เฉพาะส่วนที่ระบุหนึ่งส่วนและต้องขอแยกต่างหากพร้อมอนุมัติหลังดูตัวอย่างเช่นกัน ECU รักษาการอ้างอิงเดิม ใช้ C++ เป็นหลักสำหรับเกมเพลย์ และไม่เปิดให้ Blueprint เข้าถึง API ของ C++ เพิ่มเติม

**ควรใช้เป้าหมายใดกับ Grok Build?**

ใช้ `cursor` สำหรับเอดิเตอร์ของ Grok Build หรือ Cursor และ `grok` สำหรับเทอร์มินัลของ Grok Build

**ผลการบิลด์เก็บไว้ที่ใด?**

เก็บ `Saved/ECU/BuildResult.json` ไว้จนกว่าเซสชันถัดไปจะตรวจสอบข้อมูลนำเข้าและผลลัพธ์เสร็จ การดูตัวอย่างบิลด์ตามค่าเริ่มต้นจะไม่สร้างไฟล์ผลลัพธ์หรือสคริปต์เริ่มบิลด์

<a name="contribute"></a>

## การร่วมพัฒนาและการขอความช่วยเหลือ

ส่งคำขอแก้ไขคำแปลไปยังบรานช์ `dev` โดยคงคำสั่งและรหัสต่าง ๆ ไว้ตามเดิม ระบุไคลเอนต์และขั้นตอนที่ทดสอบ ปกปิดพาธส่วนตัวและข้อมูลโปรเจกต์ก่อนแชร์รายงาน หากพบปัญหาด้านความปลอดภัย โปรดแจ้งเป็นการส่วนตัว

[ร่วมพัฒนา](../../CONTRIBUTING.md#your-first-pull-request) · [รายงานช่องโหว่](../../SECURITY.md) · [GitHub Issues](https://github.com/mrbusysky/ecu/issues/new/choose)

ECU เป็นโครงการอิสระภายใต้สัญญาอนุญาต MIT และไม่มีความเกี่ยวข้องกับ Epic Games หรือ Anthropic [MIT](../../LICENSE)
