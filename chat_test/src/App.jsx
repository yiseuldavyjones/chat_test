import { useState, useRef, useEffect } from "react";

const SSR_COLOR = "#534AB7";
const CSR_COLOR = "#0C447C";
const SSR_BG = "#EEEDFE";
const CSR_BG = "#E6F1FB";
const SSR_BORDER = "#AFA9EC";
const CSR_BORDER = "#85B7EB";

const MOCK_RESPONSES = [
  "Next.js에서 AI 채팅을 구현할 때 SSR 방식은 Server Action을 통해 서버에서 직접 AI API를 호출합니다.",
  "CSR 방식은 useChat 훅 하나로 메시지 상태, 입력 처리, 스트리밍을 전부 처리할 수 있어 개발 속도가 빠릅니다.",
  "API 키 보안 측면에서는 두 방식 모두 클라이언트에 노출되지 않지만, SSR은 서버에만 존재하여 더 안전합니다.",
  "스트리밍 응답은 SSR에서는 ReadableStream, CSR에서는 StreamingTextResponse로 처리합니다.",
];

function TypingIndicator({ color }) {
  return (
    <div style={{ display: "flex", gap: 4, padding: "10px 14px", alignItems: "center" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: "50%", background: color,
          animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          opacity: 0.7,
        }} />
      ))}
      <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }`}</style>
    </div>
  );
}

function ChatPanel({ mode }) {
  const isSSR = mode === "SSR";
  const accent = isSSR ? SSR_COLOR : CSR_COLOR;
  const bgLight = isSSR ? SSR_BG : CSR_BG;
  const border = isSSR ? SSR_BORDER : CSR_BORDER;

  const [messages, setMessages] = useState([
    { role: "assistant", content: isSSR
      ? "안녕하세요! SSR 방식 채팅입니다. Server Action → ReadableStream 구조로 동작해요."
      : "안녕하세요! CSR 방식 채팅입니다. useChat 훅 + StreamingTextResponse 구조로 동작해요." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState("");
  const bottomRef = useRef(null);
  const respIdx = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);
    setStreaming("");

    await new Promise(r => setTimeout(r, isSSR ? 600 : 300));
    setLoading(false);

    const full = MOCK_RESPONSES[respIdx.current % MOCK_RESPONSES.length];
    respIdx.current++;
    let i = 0;
    const interval = setInterval(() => {
      i += 2;
      setStreaming(full.slice(0, i));
      if (i >= full.length) {
        clearInterval(interval);
        setMessages(prev => [...prev, { role: "assistant", content: full }]);
        setStreaming("");
      }
    }, isSSR ? 35 : 20);
  }

  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      border: `1.5px solid ${border}`, borderRadius: 14,
      overflow: "hidden", minWidth: 0,
    }}>
      <div style={{
        padding: "12px 16px", background: bgLight,
        borderBottom: `0.5px solid ${border}`,
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <div style={{
          width: 10, height: 10, borderRadius: "50%", background: accent,
        }} />
        <span style={{ fontWeight: 500, fontSize: 14, color: accent }}>
          {isSSR ? "SSR 방식" : "CSR 방식"}
        </span>
        <span style={{ fontSize: 12, color: accent, opacity: 0.7, marginLeft: "auto" }}>
          {isSSR ? "Server Action → ReadableStream" : "fetch → StreamingTextResponse"}
        </span>
      </div>

      <div style={{
        flex: 1, overflowY: "auto", padding: "14px 12px",
        display: "flex", flexDirection: "column", gap: 10,
        background: "var(--color-background-primary)",
        minHeight: 260, maxHeight: 340,
      }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: m.role === "user" ? "flex-end" : "flex-start",
          }}>
            <div style={{
              maxWidth: "82%", padding: "9px 13px", borderRadius: 12,
              fontSize: 13, lineHeight: 1.6,
              background: m.role === "user" ? accent : bgLight,
              color: m.role === "user" ? "#fff" : accent,
              borderBottomRightRadius: m.role === "user" ? 4 : 12,
              borderBottomLeftRadius: m.role === "assistant" ? 4 : 12,
            }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex" }}>
            <div style={{ background: bgLight, borderRadius: 12, borderBottomLeftRadius: 4 }}>
              <TypingIndicator color={accent} />
            </div>
          </div>
        )}
        {streaming && (
          <div style={{ display: "flex" }}>
            <div style={{
              maxWidth: "82%", padding: "9px 13px", borderRadius: 12,
              borderBottomLeftRadius: 4, fontSize: 13, lineHeight: 1.6,
              background: bgLight, color: accent,
            }}>
              {streaming}
              <span style={{
                display: "inline-block", width: 2, height: 13,
                background: accent, marginLeft: 2, verticalAlign: "middle",
                animation: "blink 0.8s step-end infinite",
              }} />
              <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{
        padding: "10px 12px", borderTop: `0.5px solid ${border}`,
        display: "flex", gap: 8, background: "var(--color-background-primary)",
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="메시지 입력 후 Enter..."
          style={{
            flex: 1, padding: "8px 12px", borderRadius: 8, fontSize: 13,
            border: `0.5px solid ${border}`, outline: "none",
            background: "var(--color-background-primary)",
            color: "var(--color-text-primary)",
          }}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          style={{
            padding: "8px 16px", borderRadius: 8, fontSize: 13,
            fontWeight: 500, border: "none", cursor: "pointer",
            background: loading ? "#ccc" : accent, color: "#fff",
            transition: "opacity 0.2s",
            opacity: loading ? 0.6 : 1,
          }}
        >
          전송
        </button>
      </div>
    </div>
  );
}

const COMPARE_ROWS = [
  ["API 키 노출", "없음 (서버)", "없음 (Route Handler)", "green", "green"],
  ["구현 난이도", "중간", "낮음", "amber", "green"],
  ["스트리밍", "ReadableStream", "StreamingTextResponse", "neutral", "neutral"],
  ["캐싱", "서버 캐싱 가능", "기본 불가", "green", "red"],
  ["SEO", "유리", "불리", "green", "red"],
  ["서버 비용", "높음", "낮음", "red", "green"],
];

const badgeStyle = (type) => {
  const map = {
    green: { bg: "#EAF3DE", color: "#27500A" },
    amber:  { bg: "#FAEEDA", color: "#633806" },
    red:    { bg: "#FCEBEB", color: "#791F1F" },
    neutral:{ bg: "#F1EFE8", color: "#444441" },
  };
  const s = map[type] || map.neutral;
  return {
    display: "inline-block", padding: "2px 10px",
    borderRadius: 99, fontSize: 12, fontWeight: 500,
    background: s.bg, color: s.color,
  };
};

export default function App() {
  return (
    <div style={{ padding: "20px 16px", maxWidth: 900, margin: "0 auto" }}>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 20 }}>
        같은 메시지를 양쪽에 입력해보세요. SSR은 서버 처리 지연을, CSR은 빠른 응답을 시뮬레이션합니다.
      </p>

      <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
        <ChatPanel mode="SSR" />
        <ChatPanel mode="CSR" />
      </div>

      <div style={{
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: 12, overflow: "hidden",
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "var(--color-background-secondary)" }}>
              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 500, borderBottom: "1px solid var(--color-border-secondary)", width: "28%" }}>항목</th>
              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 500, borderBottom: "1px solid var(--color-border-secondary)", color: SSR_COLOR }}>SSR 방식</th>
              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 500, borderBottom: "1px solid var(--color-border-secondary)", color: CSR_COLOR }}>CSR 방식</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map(([label, ssr, csr, sc, cc], i) => (
              <tr key={i} style={{ borderBottom: i < COMPARE_ROWS.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
                <td style={{ padding: "10px 14px", color: "var(--color-text-secondary)" }}>{label}</td>
                <td style={{ padding: "10px 14px" }}><span style={badgeStyle(sc)}>{ssr}</span></td>
                <td style={{ padding: "10px 14px" }}><span style={badgeStyle(cc)}>{csr}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}