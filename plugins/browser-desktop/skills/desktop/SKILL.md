---
name: desktop
description: 데스크톱 앱(메모, 캘린더, 탐색기/Finder, IDE, 메신저 등)을 cua-driver 로 조작 (macOS / Windows). 앱을 스크립트로 다룰 수 있으면 그쪽을 먼저 씀. "메모 앱에 ~ 적어줘", "이 앱에서 ~ 눌러줘", "화면 확인해줘" 등에 사용. 인자로 앱 이름이나 할 일을 받음
---

# 데스크톱 앱 작업

인자(`$ARGUMENTS`)로 할 일이 오면 바로 진행한다.

## 토큰 적게 드는 순서
1. 앱을 스크립트로 다룰 수 있으면 그쪽으로 필요한 값만 텍스트로 받는다.
   - macOS: `osascript` (메모·캘린더·미리 알림·Finder·Safari·Mail 등)
   - Windows: PowerShell (`Get-Process`, `Start-Process`, 파일·레지스트리, Outlook 같은 COM 지원 앱)
2. 화면 조작이 필요하면 `cua-driver` MCP (macOS 는 접근성 API, Windows 는 UI Automation 으로 같은 도구를 씀):
   - `launch_app` / `list_windows` 로 `pid`, `window_id` 를 얻는다.
   - `get_window_state` 는 `query` 로 필요한 요소만, `max_elements`/`max_depth` 로 상한을 둔다. 다시 읽을 땐 `since:"latest"`.
   - 클릭·입력은 `element_token`(`<snapshot_id>:<번호>`, 예 `s0000002a:11`) 으로. `element_index` 는 받지 않는다.
   - 아는 동작은 `run_steps`(+`observe:{}`) 한 번에 묶는다.
   - 접근성 트리로 안 되는 화면만 스크린샷 좌표 클릭. 스크린샷은 `screenshot_out_file` 로 저장해 필요할 때만 연다.
   - 백그라운드 키 입력이 반영되지 않는 앱(일부 터미널 등)은 `delivery_mode:"foreground"`.
3. 웹 페이지는 이 스킬 대신 `/browser-desktop:browser`.

## 앱별 경로 (위에서부터 먼저)
- JetBrains IDE (IntelliJ, PyCharm, CLion 등): IDE 의 MCP Server 가 연결돼 있으면 그 MCP 로 코드 검색·빌드·실행·디버그. 설정 위치는 Settings → **AI → MCP Server** (예전 Tools 아님), Claude Code 는 같은 화면의 Auto-Configure 로 등록. MCP 가 없으면 코드는 파일·CLI 로 다루고, IDE 동작만 cua-driver (메뉴는 `invoke_menu`).
- 앱 전용 MCP 가 있는 서비스(메일·캘린더·메신저 등): 그 MCP 를 쓰고 앱 화면은 조작하지 않는다.
- macOS 기본 앱 (메모·캘린더·미리 알림·Finder·Mail·Safari): `osascript`.
- Office (Word·Excel·PowerPoint·Outlook): 파일이면 파일을 직접 읽고 쓴다. 열린 문서는 `osascript`(macOS) / COM(Windows), 안 되면 cua-driver.
- Chrome/Edge: `/browser-desktop:browser`. cua-driver 데스크톱 포인터 도구는 쓰지 않는다.
- Electron 앱 (Teams·Slack·Postman·Obsidian 등): cua-driver. 트리가 비거나 입력이 안 먹으면 스크린샷 좌표 + `delivery_mode:"foreground"`.
- JetBrains 다이얼로그의 일부 버튼(Cancel 등)은 AX 동작이 없어 토큰·이름으로 못 누른다. 스크린샷 좌표로 클릭.
- 원격 데스크톱·VM 화면: 좌표 클릭만 된다. 가능하면 피한다.
- 보안 에이전트·시스템 설정: 조작하지 않는다. 필요하면 사용자에게 요청.

## 속도
- 에이전트 커서 애니메이션은 동작마다 지연을 더한다. 사람이 지켜볼 필요가 없으면 `set_config` 로 끈다: `cursor.badges:"off"`, `cursor.float:"off"`, `cursor.halo:"off"`, `cursor.rotate:"off"`, `cursor.motion.style:"classic"`, `cursor.motion.timing:"native"` (`~/.cua-driver/config.json` 에 저장됨).

## 규칙
- 메시지 발송, 파일 삭제, 결제, 시스템 설정 변경 등 되돌리기 어려운 동작은 하기 전에 사용자에게 확인한다.
- 권한·연결 오류면 `/browser-desktop:setup` 을 안내한다.
- Windows 에서 관리자 권한으로 실행된 앱은 조작이 막힐 수 있다. 그럴 땐 사용자에게 알린다.
- 자세한 사용법은 cua-driver 공식 skill(`cua-driver skills install`)을 참고한다.
