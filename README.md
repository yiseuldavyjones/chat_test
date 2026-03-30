# Next.js AI Chat — SSR vs CSR 비교 데모

Next.js 환경에서 AI 채팅 기능을 구현하는 두 가지 방식(SSR / CSR)을 인터랙티브하게 비교하는 데모 앱입니다.

---

## 프로젝트 구조

```
.
├── app/
│   ├── actions/
│   │   └── chat.ts          # SSR 방식 — Server Action
│   ├── api/
│   │   └── chat/
│   │       └── route.ts     # CSR 방식 — API Route Handler
│   ├── components/
│   │   ├── ChatSSR.tsx      # SSR 채팅 클라이언트 컴포넌트
│   │   └── ChatCSR.tsx      # CSR 채팅 컴포넌트 (useChat 훅)
│   └── page.tsx             # 메인 페이지 (비교 레이아웃)
├── .env.local               # API 키 환경변수
└── README.md
```

---

## 시작하기

### 1. 패키지 설치

```bash
npm install
# 또는
pnpm install
```

### 2. 환경변수 설정

`.env.local` 파일을 생성하고 Anthropic API 키를 입력합니다.

```env
ANTHROPIC_API_KEY=your_api_key_here
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 으로 접속합니다.

---

## SSR 방식 vs CSR 방식

| 항목 | SSR 방식 | CSR 방식 |
|------|----------|----------|
| API 키 노출 | 없음 (서버에만 존재) | 없음 (Route Handler에 존재) |
| 구현 난이도 | 중간 | 낮음 (useChat 훅 활용 시) |
| 스트리밍 방식 | Server Action → ReadableStream | fetch → StreamingTextResponse |
| 캐싱 | 서버 캐싱 적용 가능 | 기본 불가 (별도 처리 필요) |
| SEO | 유리 | 불리 |
| 서버 비용 | 상대적으로 높음 | 낮음 |
| 추천 상황 | 보안·캐싱이 중요한 서비스 | 빠른 인터랙션이 핵심인 서비스 |

---

## 핵심 코드 설명

### SSR — Server Action (`app/actions/chat.ts`)

```ts
"use server";

import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

export async function sendMessage(userMessage: string) {
  const result = await streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    messages: [{ role: "user", content: userMessage }],
  });

  return result.toReadableStream();
}
```

서버에서 직접 AI API를 호출하고 ReadableStream을 반환합니다.
API 키는 서버에만 존재하며 클라이언트에 노출되지 않습니다.

---

### CSR — API Route Handler (`app/api/chat/route.ts`)

```ts
import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = await streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    messages,
  });

  return result.toDataStreamResponse();
}
```

클라이언트의 fetch 요청을 받아 AI API를 호출하고 스트리밍 응답을 반환합니다.

---

### CSR — 클라이언트 컴포넌트 (`app/components/ChatCSR.tsx`)

```tsx
"use client";

import { useChat } from "ai/react";

export default function ChatCSR() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: "/api/chat",
  });

  return (
    <div>
      <div>
        {messages.map((m) => (
          <p key={m.id}>
            <strong>{m.role}:</strong> {m.content}
          </p>
        ))}
      </div>
      <form onSubmit={handleSubmit}>
        <input value={input} onChange={handleInputChange} placeholder="메시지 입력..." />
        <button type="submit">전송</button>
      </form>
    </div>
  );
}
```

Vercel AI SDK의 `useChat` 훅으로 상태 관리, 입력 처리, 스트리밍을 한 번에 처리합니다.

---

## 사용 기술

- [Next.js 14+](https://nextjs.org/) — App Router 기반
- [Vercel AI SDK](https://sdk.vercel.ai/) — streamText, useChat, StreamingTextResponse
- [Anthropic Claude API](https://docs.anthropic.com/) — claude-sonnet-4-20250514
- TypeScript

---

## 다음 단계

- 대화 히스토리 DB 저장 (Prisma + PostgreSQL)
- 사용자 인증 연동 (NextAuth.js)
- 에러 핸들링 및 재시도 로직
- 멀티 모델 지원 (GPT-4o, Gemini 등)
