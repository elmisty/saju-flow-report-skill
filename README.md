# pouri-report-v2-skill

이 스킬은 이름, 성별, 생년월일시와 시간대를 입력받아 사주 명식, 대운, 세운, 월운, 인생 리포트와 2027년 신년운세를 생성합니다.

Pouri 공개 목차와 미리보기의 정보 구조와 친절한 설명 흐름을 참고했습니다. Pouri의 비공개 문구와 내부 산출 모델을 포함하지 않는 분석 기반 구현입니다.

## 실행

```bash
node scripts/generate-report.mjs input.json report.json
node scripts/generate-pdf.mjs report.json output.pdf
```

PDF 생성을 위해 로컬 Chrome 또는 Chromium이 필요합니다.
