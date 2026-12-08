---
name: setup
description: browser-desktop 플러그인 연동 점검 — node/npx, cua-driver 설치와 macOS 권한, Chrome 원격 디버깅(로그인 Chrome 연결) 상태를 확인하고 안 된 부분의 설정 방법을 안내. "브라우저 연동 점검", "cua-driver 안 돼", "로그인 크롬 연결 확인" 등에 사용
---

# browser-desktop 연동 점검

아래를 순서대로 확인하고 결과를 표(항목 / 상태 / 조치)로 보여준다. 설정은 사용자가 직접 바꾸게 안내만 한다 (권한 토글, Chrome 체크박스를 대신 누르지 않는다).

1. **node / npx** — `command -v npx && node --version`. 없으면 `brew install node`.
2. **cua-driver 설치** — `command -v cua-driver || ls ~/.local/bin/cua-driver`, `cua-driver --version`.
   없으면 설치 안내: https://cua.ai/docs/cua-driver (macOS 는 `/Applications/CuaDriver.app` + `~/.local/bin/cua-driver` 링크).
3. **cua-driver 권한** — `cua-driver permissions status`. 손쉬운 사용 / 화면 기록 중 꺼진 게 있으면 `cua-driver permissions grant` 를 사용자가 실행하게 안내.
4. **로그인 Chrome (chrome-devtools-login)**
   - Chrome 144 이상인지: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --version`
   - 원격 디버깅이 켜졌는지: `head -1 ~/Library/Application\ Support/Google/Chrome/DevToolsActivePort` (첫 줄이 포트)
     - 파일이 없으면: Chrome 에서 `chrome://inspect/#remote-debugging` 을 열고 **Allow remote debugging** 을 켜게 안내. 창이 여러 개면 모든 창에서 뜨는 확인을 허용해야 한다.
     - `Operation not permitted` 면: 이 터미널 앱(iTerm, IntelliJ 등)에 macOS **전체 디스크 접근 권한**을 주고 앱을 완전히 종료 후 다시 켜게 안내.
   - 실제 연결: `chrome-devtools-login` MCP 의 `list_pages` 를 호출해 탭 목록이 오는지 본다.
5. **MCP 연결** — Claude Code 면 `claude mcp list` 에서 `plugin:browser-desktop:*` 3개, opencode 면 `opencode mcp list` 에서 `playwright` / `chrome-devtools-login` / `cua-driver` 가 connected 인지 본다.

계정(로그인)은 Chrome 에 로그인된 프로필을 그대로 쓴다. 계정을 바꾸려면 Chrome 에서 프로필/계정을 바꾸면 되고 플러그인 설정은 그대로 둔다.
