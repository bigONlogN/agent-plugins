---
name: setup
description: browser-desktop 플러그인 연동 점검 (macOS / Windows) — node, cua-driver 설치와 권한, Chrome 원격 디버깅(로그인 Chrome 연결) 상태를 확인하고 안 된 부분의 설정 방법을 안내. "브라우저 연동 점검", "cua-driver 안 돼", "로그인 크롬 연결 확인" 등에 사용
---

# browser-desktop 연동 점검

지금 OS(macOS / Windows)에 맞는 절만 따라 확인하고, 결과를 표(항목 / 상태 / 조치)로 보여준다. 설정은 사용자가 직접 바꾸게 안내만 한다 (권한 토글, Chrome 체크박스를 대신 누르지 않는다).

## 공통
1. **node** — `node --version` (18 이상). 없으면 https://nodejs.org 에서 설치 (macOS 는 `brew install node` 도 가능).
2. **MCP 연결** — Claude Code 면 `claude mcp list` 에서 `plugin:browser-desktop:*` 3개, opencode 면 `opencode mcp list` 에서 `playwright` / `chrome-devtools-login` / `cua-driver` 가 connected 인지 본다.
3. **로그인 Chrome 실제 연결** — `chrome-devtools-login` MCP 의 `list_pages` 를 호출해 탭 목록이 오는지 본다.
4. Chrome 144 이상이어야 한다. Chrome 에서 `chrome://version` 으로 확인하게 안내.

## macOS
- **cua-driver 설치** — `cua-driver --version` 또는 `~/.local/bin/cua-driver --version`. 없으면 `/bin/bash -c "$(curl -fsSL https://cua.ai/driver/install.sh)"`.
- **cua-driver 권한** — `cua-driver permissions status`. 손쉬운 사용 / 화면 기록 중 꺼진 게 있으면 사용자가 `cua-driver permissions grant` 를 실행하게 안내.
- **원격 디버깅** — `head -1 ~/Library/Application\ Support/Google/Chrome/DevToolsActivePort` (첫 줄이 포트).
  - 파일이 없으면: `chrome://inspect/#remote-debugging` → **Allow remote debugging** 켜기. 창이 여러 개면 모든 창의 확인을 허용.
  - `Operation not permitted` 면: 이 터미널 앱(iTerm, IntelliJ 등)에 **전체 디스크 접근 권한**을 주고 앱을 완전히 종료 후 다시 켜게 안내.

## Windows (PowerShell)
- **cua-driver 설치** — `cua-driver --version` 또는 `& "$env:LOCALAPPDATA\Programs\Cua\cua-driver\bin\cua-driver.exe" --version`. 없으면 `irm https://cua.ai/driver/install.ps1 | iex`.
- **cua-driver 상태** — `cua-driver doctor`. 별도 권한 토글은 없지만 로그인한 사용자 데스크톱에서 실행돼야 한다 (서비스/Session 0 불가). 관리자 권한으로 띄운 앱은 일반 권한 에이전트가 조작하지 못할 수 있다.
- **원격 디버깅** — `Get-Content "$env:LOCALAPPDATA\Google\Chrome\User Data\DevToolsActivePort" -TotalCount 1` (첫 줄이 포트).
  - 파일이 없으면: `chrome://inspect/#remote-debugging` → **Allow remote debugging** 켜기. 창이 여러 개면 모든 창의 확인을 허용.

계정(로그인)은 Chrome 에 로그인된 프로필을 그대로 쓴다. 계정을 바꾸려면 Chrome 에서 프로필/계정을 바꾸면 되고 플러그인 설정은 그대로 둔다.
