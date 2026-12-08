#!/bin/sh
# opencode 용 설치: MCP 3개를 opencode.json 에 넣고, skill 3개를 복사하고, 슬래시 명령을 만든다.
# opencode 는 Claude 플러그인 형식을 읽지 않으므로 같은 skills/ 를 opencode 위치로 옮겨 쓴다.
# 다시 실행하면 skill·명령을 최신으로 덮어쓰고, 이미 있는 MCP 항목은 건드리지 않는다.
#   sh plugins/browser-desktop/opencode/install.sh              설치 / 업데이트
#   sh plugins/browser-desktop/opencode/install.sh --uninstall  skill·명령 제거 (MCP 항목은 남김)
set -e
PLUGIN="$(cd "$(dirname "$0")/.." && pwd)"
DIR="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"

for s in setup browser desktop; do
  name="browser-desktop-$s"
  if [ "$1" = "--uninstall" ]; then
    rm -f "$DIR/skills/$name/SKILL.md" "$DIR/commands/$name.md"
    rmdir "$DIR/skills/$name" 2>/dev/null || true
    echo "제거: $name"
    continue
  fi
  # opencode 는 skill 폴더 이름과 name 이 같아야 해서 browser-desktop- 접두사를 붙인다
  mkdir -p "$DIR/skills/$name" "$DIR/commands"
  sed -e "s/^name: $s\$/name: $name/" -e "s#/browser-desktop:#/browser-desktop-#g" "$PLUGIN/skills/$s/SKILL.md" > "$DIR/skills/$name/SKILL.md"
  printf -- '---\ndescription: browser-desktop %s\n---\n%s skill 의 절차대로 진행한다. 인자: $ARGUMENTS\n' "$s" "$name" > "$DIR/commands/$name.md"
  echo "skill·명령: $name"
done
[ "$1" = "--uninstall" ] && exit 0

python3 - "$DIR/opencode.json" <<'PY'
import json, os, re, shutil, sys, time
path = sys.argv[1]
cua = shutil.which("cua-driver") or os.path.expanduser("~/.local/bin/cua-driver")
want = {
    "playwright": ["npx", "-y", "@playwright/mcp@latest"],
    "chrome-devtools-login": ["npx", "-y", "chrome-devtools-mcp@latest", "--autoConnect", "--no-usage-statistics"],
    "cua-driver": [cua, "mcp"],
}
text = open(path).read() if os.path.exists(path) else "{}"
# opencode.json 은 // 주석을 허용한다. 맨 위 주석 줄은 그대로 남긴다.
head = ""
for line in text.splitlines(True):
    if not line.lstrip().startswith("//"):
        break
    head += line
cfg = json.loads(re.sub(r"^\s*//.*$", "", text, flags=re.M))
mcp = cfg.setdefault("mcp", {})
added = [k for k in want if k not in mcp]
for k in want:
    if k in added:
        mcp[k] = {"type": "local", "command": want[k], "enabled": True}
    print(("MCP 추가: " if k in added else "MCP 이미 있음: ") + k)
if added:
    if os.path.exists(path):
        shutil.copy2(path, f"{path}.bak-{time.strftime('%Y%m%d-%H%M%S')}")
    with open(path, "w") as f:
        f.write(head)
        json.dump(cfg, f, indent=2, ensure_ascii=False)
PY
echo "완료. opencode 를 다시 시작한 뒤 /browser-desktop-setup 으로 점검하세요."
