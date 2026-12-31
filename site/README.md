# 사주 흐름 리포트 웹 사이트

이 프로젝트는 이름, 성별, 생년월일시를 입력받아 사주 명식, 대운, 세운, 월운, 인생 리포트와 2027년 신년운세를 보여주는 Docker 웹앱입니다.

## 개발 환경에서 실행

```bash
cp .env.example .env
docker compose up --build
```

WSL에서는 브라우저에서 `http://localhost:18080`을 엽니다. 포트가 겹치면 `.env`의 `HOST_PORT`만 바꾸면 됩니다.

## 운영 배포

운영 서버는 WSL 경로를 알 필요가 없습니다. 저장소를 운영 환경으로 복사한 뒤 Docker가 설치된 호스트에서 다음 명령을 실행합니다.

```bash
docker compose --env-file .env.prod up -d --build
```

`.env.prod`에는 `HOST_PORT`, `TARGET_YEAR`, `MAX_BODY_BYTES`처럼 환경에 맞는 값만 둡니다. HTTPS는 운영 환경의 리버스 프록시나 로드밸런서에서 종료하고, 컨테이너는 내부 HTTP 포트 8080으로 연결합니다. 컨테이너는 출생 정보를 파일이나 데이터베이스에 저장하지 않습니다.

## API

- `GET /api/health`
- `POST /api/report`
- `POST /api/pdf`

출생 정보는 서버 메모리에서 계산에만 사용합니다. 운영 환경에서는 HTTPS, 접근 제어, 로그 비식별화와 저장 정책을 별도로 설정하세요.
