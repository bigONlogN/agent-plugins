---
name: browser
description: 웹 페이지를 열어 읽거나 조작. 로그인이 필요한 페이지(SSO, 사내/개인 계정)는 로그인된 내 Chrome(chrome-devtools-login)으로, 로그인 없이 되는 페이지나 깨끗한 환경이 필요하면 playwright 로. "이 페이지 열어서 확인해줘", "로그인된 크롬으로 들어가서 ~", "웹에서 ~ 눌러줘" 등에 사용. 인자로 URL 이나 할 일을 받음
---

# 브라우저 작업

인자(`$ARGUMENTS`)로 URL 이나 할 일이 오면 바로 진행한다. 없으면 무엇을 할지 묻는다.

## 어느 MCP 를 쓸지
| 상황 | MCP |
|---|---|
| 로그인 상태가 필요한 페이지 (SSO, 내 계정) | `chrome-devtools-login` — 지금 Chrome 에 로그인된 계정을 그대로 씀 |
| 로그인이 필요 없거나, 내 브라우저를 건드리면 안 될 때 | `playwright` — 별도 브라우저 |

애매하면 playwright 로 먼저 열고, 로그인 화면이 나오면 chrome-devtools-login 으로 바꾼다.

## 규칙
- 읽기는 텍스트 스냅샷 우선 (`take_snapshot` / `browser_snapshot`). 스크린샷은 레이아웃 확인이 필요할 때만.
- chrome-devtools-login 은 사용자의 실제 브라우저다. 새 탭(`new_page`)에서 작업하고, 사용자가 열어 둔 탭을 닫거나 이동시키지 않는다.
- 비밀번호·OTP 입력, 결제, 메일/메시지 발송, 삭제처럼 되돌리기 어려운 동작은 하기 전에 사용자에게 확인한다. 비밀번호는 사용자가 직접 입력하게 한다.
- 연결이 안 되면 `/browser-desktop:setup` 을 안내한다 (원격 디버깅이 꺼졌거나 Chrome 을 다시 켠 경우가 대부분).
