# 카피라이트 스튜디오

기존 Streamlit `상품 홍보글 도우미`를 Next.js 기반으로 새로 만든 업그레이드 웹앱입니다. 원본 프로젝트는 수정하지 않습니다.

## 현재 작동하는 기능

- 상품 정보 입력
- 3개 샘플 데이터 불러오기
- 말투와 글 길이 선택
- 제목, 짧은 글, 긴 글, 문자 문구, 블로그 소개문, 체크리스트 생성
- 결과 직접 수정 및 클립보드 복사
- Markdown 파일 다운로드
- 브라우저 localStorage에 기록 저장
- 저장 기록 목록, 검색, 상태 필터, 다시 열기, 삭제
- 모바일 대응 화면

Supabase 환경변수가 있으면 기록을 Supabase에 저장하고, 없으면 자동으로 브라우저 localStorage를 사용합니다.

## 로컬 실행

```powershell
npm install
npm run dev
```

브라우저에서 <http://localhost:3000>을 엽니다.

배포 전 점검:

```powershell
npm run lint
npm run build
```

## Supabase 연결 준비

1. Supabase에서 새 프로젝트를 만듭니다.
2. SQL Editor에서 `supabase/schema.sql`을 실행합니다.
3. `.env.example`을 참고해 `.env.local`을 만듭니다.
4. 아래 두 값만 넣습니다.

```text
NEXT_PUBLIC_SUPABASE_URL=프로젝트_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=anon_public_key
```

`service_role` 키와 Database password는 넣지 않습니다. `.env.local`은 `.gitignore`에 포함되어 GitHub에 올라가지 않습니다.

Supabase 연결 시 저장, 목록 조회, 상태 변경, 삭제가 실제 데이터베이스에서 작동합니다.

## Vercel 배포

GitHub 저장소에 이 프로젝트를 올린 뒤 Vercel에서 저장소를 Import합니다. Framework Preset은 Next.js가 자동 감지됩니다. Supabase를 연결했다면 Vercel Project Settings의 Environment Variables에도 위 두 환경변수를 추가합니다.

## 주의

- 생성 결과의 가격, 할인, 원재료, 건강·효능, 배송 조건은 사람이 확인해야 합니다.
- 공개 Supabase 정책은 실습용입니다. 개인정보나 민감한 영업 자료를 저장하지 마세요.
- 실제 서비스에서는 로그인과 사용자별 Row Level Security 정책을 추가해야 합니다.
