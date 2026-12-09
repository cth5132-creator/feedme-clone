# 본문 추출

## Decisions

- 웹 페이지 본문은 defuddle 라이브러리로 Markdown으로 추출합니다. Node에서는 `defuddle/node` 진입점과 별도 DOM 구현(`linkedom`)을 함께 씁니다.
- 대상 페이지의 HTML은 서버에서 가져옵니다.
- defuddle의 유료 호스팅 API(`defuddle.md/<url>`)는 쓰지 않습니다.

## Why

defuddle 사용은 사용자가 필수로 지정했습니다. 브라우저는 CORS 때문에 다른 사이트의 HTML을 직접 읽을 수 없어서 서버에서 가져와야 합니다. 호스팅 API는 일정 요청 이후 API 키와 결제가 필요합니다.

## Boundaries

- 공개 HTML에서 defuddle이 찾은 본문만 다룹니다. 로그인이 필요한 페이지나 스크립트로 내용을 그리는 페이지는 범위 밖입니다.
- 저자는 페이지에 따라 빈 문자열로 옵니다. 저자가 없는 경우를 정상으로 다룹니다.
- 서버 요청 하드닝(내부망 주소 차단, 요청 횟수 제한 등)은 `AGENTS.md`의 검증 예산에 따라 하지 않습니다.

## Reconsider when

- 봇 차단(Cloudflare 등)이나 User-Agent 검사 때문에 가져오기 실패가 주요 불만이 되면 가져오는 방식을 다시 봅니다.
