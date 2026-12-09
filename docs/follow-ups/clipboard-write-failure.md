# 클립보드 쓰기가 거부되면 복사·긴 본문 열기가 조용히 멈춤

- 증상: navigator.clipboard.writeText가 거부되면 복사하기는 반응이 없고, 긴 본문 폴백의 ChatGPT·Claude로 열기는 새 탭도 열지 않습니다.
- 근거: app/_components/send-to-llm.tsx의 open(), app/_components/result-card.tsx의 copy()가 writeText 실패를 잡지 않습니다(code-review low 지적). 일반 Chrome 클릭 경로에서는 쓰기가 성공함을 런타임으로 확인했습니다.
- 추정 원인: 권한 거부나 포커스 상실 시 예외 미처리.
- 시도한 것: 없음(수용 기준 밖이라 보류).
- 다음 단계: writeText를 try/catch로 감싸고, 실패해도 새 탭은 열며 실패 안내 토스트를 띄웁니다.
