#!/usr/bin/env node
// MCP 서버를 OS(macOS / Windows)에 맞는 명령으로 실행한다. .mcp.json 은 하나만 두고 여기서 나눈다.
//   node run.js playwright | chrome-devtools-login | cua-driver
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const win = process.platform === "win32";
const npx = win ? "npx.cmd" : "npx";

function cuaDriver() {
  const candidates = win
    ? [
        process.env.CUA_DRIVER_RS_INSTALL_DIR && path.join(process.env.CUA_DRIVER_RS_INSTALL_DIR, "cua-driver.exe"),
        path.join(process.env.LOCALAPPDATA || "", "Programs", "Cua", "cua-driver", "bin", "cua-driver.exe"),
      ].filter(Boolean)
    : [path.join(os.homedir(), ".local", "bin", "cua-driver"), "/Applications/CuaDriver.app/Contents/MacOS/cua-driver"];
  return candidates.find((p) => fs.existsSync(p)) || (win ? "cua-driver.exe" : "cua-driver");
}

const servers = {
  playwright: [npx, ["-y", "@playwright/mcp@latest"]],
  "chrome-devtools-login": [npx, ["-y", "chrome-devtools-mcp@latest", "--autoConnect", "--no-usage-statistics"]],
  "cua-driver": [cuaDriver(), ["mcp"]],
};

const target = servers[process.argv[2]];
if (!target) {
  console.error(`사용: node run.js <${Object.keys(servers).join("|")}>`);
  process.exit(2);
}
// Windows 에서 .cmd 는 shell 을 거쳐야 실행된다
const child = spawn(target[0], target[1], { stdio: "inherit", shell: win && target[0].endsWith(".cmd") });
child.on("error", (e) => {
  console.error(`${process.argv[2]} 실행 실패: ${e.message}`);
  process.exit(1);
});
child.on("exit", (code, signal) => process.exit(signal ? 1 : code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
