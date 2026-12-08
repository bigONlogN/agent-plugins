# agent-plugins

브라우저와 데스크톱 앱을 에이전트에서 다루는 Claude Code 플러그인 마켓플레이스.

## browser-desktop

| MCP | 용도 |
|---|---|
| `playwright` | 별도 브라우저. 로그인 없이 되는 페이지, 깨끗한 환경 |
| `chrome-devtools-login` | 지금 로그인된 내 Chrome 을 그대로 사용 (계정은 Chrome 에서 바꾸면 됨) |
| `cua-driver` | 데스크톱 앱 조작 (macOS 접근성 API) |

| 명령 | 동작 |
|---|---|
| `/browser-desktop:setup` | node, cua-driver 설치·권한, Chrome 원격 디버깅 상태 점검 |
| `/browser-desktop:browser [URL 또는 할 일]` | 웹 작업. 로그인 필요하면 내 Chrome, 아니면 playwright |
| `/browser-desktop:desktop [할 일]` | 데스크톱 앱 작업. AppleScript 먼저, 안 되면 cua-driver |

명령 없이 "로그인된 크롬으로 ~ 열어줘", "메모 앱에 ~ 적어줘" 처럼 말해도 같은 skill 이 실행됩니다.

### 지원 OS
macOS, Windows. 같은 플러그인을 그대로 설치하면 MCP 를 띄울 때 `scripts/run.js` 가 OS 를 보고 알맞은 명령(`npx` / `npx.cmd`, `cua-driver` / `cua-driver.exe`)을 고릅니다. skill 문서에도 OS 별 절이 있어 에이전트가 자기 OS 에 맞는 쪽을 따릅니다.

### 사전 준비 (최초 1회)
| | macOS | Windows (PowerShell) |
|---|---|---|
| node 18+ | `brew install node` 또는 nodejs.org | nodejs.org 설치본 |
| cua-driver | `/bin/bash -c "$(curl -fsSL https://cua.ai/driver/install.sh)"` 후 `cua-driver permissions grant` (손쉬운 사용, 화면 기록) | `irm https://cua.ai/driver/install.ps1 \| iex` 후 `cua-driver doctor` |
| 로그인 Chrome (144+) | `chrome://inspect/#remote-debugging` → **Allow remote debugging** | 같음 |

- 창이 여러 개면 모든 창에서 원격 디버깅 확인을 허용해야 합니다.
- macOS 에서 터미널이 `DevToolsActivePort` 를 못 읽으면(`Operation not permitted`) 그 터미널 앱에 **전체 디스크 접근 권한**을 주고 다시 실행하세요.
- Windows 에서 cua-driver 는 로그인한 사용자 데스크톱에서 실행돼야 하고, 관리자 권한으로 띄운 앱은 조작이 막힐 수 있습니다.

### 설치
```bash
claude plugin marketplace add bigONlogN/agent-plugins
claude plugin install browser-desktop@agent-plugins
```
Claude Code 를 다시 시작한 뒤 `/browser-desktop:setup` 으로 확인합니다.

### Codex
Codex 도 같은 디렉터리(`.claude-plugin/plugin.json`, `.mcp.json`, `skills/`)를 플러그인으로 읽습니다.
```bash
codex plugin marketplace add bigONlogN/agent-plugins
codex plugin add browser-desktop@agent-plugins
```
> `chrome-devtools-login` 은 로그인된 브라우저 전체를 에이전트에 넘깁니다. 회사 계정이 로그인된 Chrome 이라면 회사 정책상 허용되는 에이전트에서만 설치하세요.

### opencode
opencode 는 Claude 플러그인 형식을 읽지 않으므로 설치 스크립트로 같은 skill 과 MCP 를 넣습니다.
```bash
git clone https://github.com/bigONlogN/agent-plugins.git
node agent-plugins/plugins/browser-desktop/opencode/install.js              # 설치 / 업데이트
node agent-plugins/plugins/browser-desktop/opencode/install.js --uninstall  # skill·명령 제거
```
macOS, Windows 모두 같은 명령입니다. MCP 는 clone 한 위치의 `scripts/run.js` 를 가리키므로 clone 한 폴더를 지우거나 옮기면 다시 실행하세요.
- `~/.config/opencode/opencode.json` 의 `mcp` 에 3개를 넣습니다. 같은 이름이 이미 있으면 건드리지 않고, 바꾸기 전에 백업합니다
- skill 은 `~/.config/opencode/skills/browser-desktop-*` (Windows 도 `%USERPROFILE%\.config\opencode`), 명령은 `/browser-desktop-setup`, `/browser-desktop-browser`, `/browser-desktop-desktop`

### 주의
- 이미 같은 명령·인자로 등록한 MCP(예: `claude mcp add` 로 넣은 playwright)가 있으면 Claude Code 는 하나만 띄웁니다. 중복 등록은 지워도 됩니다.
- 비밀번호 입력, 발송, 삭제, 결제처럼 되돌리기 어려운 동작은 skill 이 실행 전에 확인을 받습니다.
