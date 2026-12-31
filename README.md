# saju-flow-report

`사주 흐름 리포트`는 이름, 성별, 생년월일시와 시간대를 입력받아 사주 명식, 대운, 세운, 월운, 인생 리포트와 2027년 신년운세를 생성합니다.

## 스킬 실행

```bash
node scripts/generate-report.mjs input.json report.json
node scripts/generate-pdf.mjs report.json output.pdf
```

PDF 생성을 위해 Chrome 또는 Chromium이 필요합니다. 입력 형식은 `references/input-schema.json`에서 확인할 수 있습니다.

## 웹 사이트 실행

Docker와 WSL 환경에서는 `site` 폴더의 시작 스크립트를 사용하면 됩니다.

Windows에서는 `site/start-docker.bat`을 더블클릭하거나 다음 PowerShell 명령을 실행합니다.

```powershell
cd site
.\start-docker.ps1 -OpenBrowser
```

WSL/Linux에서는 다음 명령을 실행합니다.

```bash
cd site
./start-docker.sh
```

스크립트는 `.env`를 자동 준비하고 Docker Compose를 백그라운드로 빌드·실행한 뒤 `/api/health` 응답을 확인합니다. 브라우저에서 `http://localhost:18080`을 열면 출생 정보 입력, 결과 확인, PDF 다운로드를 사용할 수 있습니다. 포트가 겹치면 `.env`의 `HOST_PORT`를 바꿉니다.

## 포함 기능

- 사주 네 기둥과 오행 근거
- 십성·신살을 풀어 쓴 인생 리포트
- 다섯 축 운세 레이더
- 10년 단위 대운, 인접 세운, 12개월 월운
- 2027년 신년운세와 월별 흐름
- A4 12페이지 PDF 다운로드

결과는 입력된 출생 정보와 계산 규칙에 기반한 참고용 해석입니다. 건강, 법률, 고용, 주거, 신용, 재정과 관련된 중요한 결정은 별도의 전문 판단과 함께 검토하세요.


