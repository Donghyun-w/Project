# Sport Dashboard - Vercel Copy

원본 프로젝트를 보존한 채, GitHub를 통해 Vercel에 바로 올릴 수 있도록 구조를 변환한 사본입니다.

## 포함된 구조

- `src/` : Vite + React 프런트엔드
- `api/scoreboard.js` : Vercel Serverless Function
- `api/team-news.js` : Vercel Serverless Function
- `server/core.mjs` : 로컬 서버와 Vercel 함수가 함께 쓰는 공통 로직

## 환경변수

Vercel 프로젝트에 아래 값을 추가하세요.

- `BALLDONTLIE_API_KEY`

로컬 개발용으로는 아래처럼 준비하면 됩니다.

1. `.env.example`을 복사해서 `.env.local` 생성
2. `BALLDONTLIE_API_KEY` 값 입력

## 로컬 실행

### API 서버

`npm run dev:api`

### 웹 화면

`npm run dev`

## GitHub -> Vercel 배포

1. 이 `vercel-copy` 폴더만 별도 저장소로 업로드
2. [Vercel](https://vercel.com/)에서 `Add New Project`
3. GitHub 저장소 연결
4. Framework Preset은 `Vite`
5. Build Command는 `npm run build`
6. Output Directory는 `dist`
7. Environment Variables에 `BALLDONTLIE_API_KEY` 추가
8. Deploy 실행

## 참고

- 프런트는 `/api/scoreboard`, `/api/team-news`를 같은 도메인에서 호출합니다.
- Vercel 배포 시 별도 Express/Node 상시 서버 없이 함수 단위로 동작합니다.
