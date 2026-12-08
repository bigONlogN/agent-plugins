#!/usr/bin/env node
// opencode 용 설치 (macOS / Windows): MCP 3개를 opencode.json 에 넣고, skill 3개를 복사하고, 슬래시 명령을 만든다.
// opencode 는 Claude 플러그인 형식을 읽지 않으므로 같은 skills/ 를 opencode 위치로 옮겨 쓴다.
// 다시 실행하면 skill·명령을 최신으로 덮어쓰고, 이미 있는 MCP 항목은 건드리지 않는다.
//   node plugins/browser-desktop/opencode/install.js              설치 / 업데이트
//   node plugins/browser-desktop/opencode/install.js --uninstall  skill·명령 제거 (MCP 항목은 남김)
const fs = require("fs");
const os = require("os");
const path = require("path");

const PLUGIN = path.resolve(__dirname, "..");
// opencode 는 Windows 에서도 ~/.config/opencode 를 쓴다
const DIR = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "opencode");
const uninstall = process.argv.includes("--uninstall");

for (const s of ["setup", "browser", "desktop"]) {
  const name = `browser-desktop-${s}`;
  const skillDir = path.join(DIR, "skills", name);
  const cmd = path.join(DIR, "commands", `${name}.md`);
  if (uninstall) {
    fs.rmSync(skillDir, { recursive: true, force: true });
    fs.rmSync(cmd, { force: true });
    console.log(`제거: ${name}`);
    continue;
  }
  // opencode 는 skill 폴더 이름과 name 이 같아야 해서 browser-desktop- 접두사를 붙인다
  const body = fs
    .readFileSync(path.join(PLUGIN, "skills", s, "SKILL.md"), "utf8")
    .replace(new RegExp(`^name: ${s}$`, "m"), `name: ${name}`)
    .replaceAll("/browser-desktop:", "/browser-desktop-");
  fs.mkdirSync(skillDir, { recursive: true });
  fs.mkdirSync(path.dirname(cmd), { recursive: true });
  fs.writeFileSync(path.join(skillDir, "SKILL.md"), body);
  fs.writeFileSync(cmd, `---\ndescription: browser-desktop ${s}\n---\n${name} skill 의 절차대로 진행한다. 인자: $ARGUMENTS\n`);
  console.log(`skill·명령: ${name}`);
}
if (uninstall) process.exit(0);

// MCP 는 플러그인과 같은 런처(scripts/run.js)로 띄운다. OS 별 명령은 런처가 고른다.
const run = path.join(PLUGIN, "scripts", "run.js");
const want = ["playwright", "chrome-devtools-login", "cua-driver"];
const file = path.join(DIR, "opencode.json");
const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "{}";
// opencode.json 은 // 주석을 허용한다. 맨 위 주석 줄은 그대로 남긴다.
const lines = text.split(/(?<=\n)/);
let head = "";
for (const l of lines) {
  if (!l.trimStart().startsWith("//")) break;
  head += l;
}
const cfg = JSON.parse(text.replace(/^\s*\/\/.*$/gm, "") || "{}");
cfg.mcp = cfg.mcp || {};
const added = want.filter((k) => !(k in cfg.mcp));
for (const k of want) {
  if (added.includes(k)) cfg.mcp[k] = { type: "local", command: ["node", run, k], enabled: true };
  console.log(`${added.includes(k) ? "MCP 추가" : "MCP 이미 있음"}: ${k}`);
}
if (added.length) {
  if (fs.existsSync(file)) {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
    fs.copyFileSync(file, `${file}.bak-${stamp}`);
  }
  fs.writeFileSync(file, head + JSON.stringify(cfg, null, 2));
}
console.log("완료. opencode 를 다시 시작한 뒤 /browser-desktop-setup 으로 점검하세요.");
