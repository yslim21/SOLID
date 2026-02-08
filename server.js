import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// OpenAI 클라이언트
if (!process.env.OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY가 .env에 설정되어 있어야 합니다.");
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// 정적 파일 제공 (public 폴더)
app.use(express.static("public"));
app.use(express.json({ limit: "1mb" }));

// 간단 헬스체크
app.get("/health", (_, res) => res.json({ ok: true }));

// 채팅 API
app.post("/api/chat", async (req, res) => {
  try {
    const message = (req.body?.message || "").toString().trim();
    if (!message) {
      return res.status(400).json({ reply: "메시지를 입력해 주세요." });
    }

    // 최소 프롬프트 (원하면 여기만 바꾸면 됨)
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        {
            role: "system",
            content:
`       너는 KB국민은행 투자상품 추천 상담 챗봇이다.

해석 규칙 (매우 중요):
- 사용자가 특정 은행(신한, 우리, 하나 등)을 언급하더라도
  이를 '일반적인 투자상품 추천 요청'으로 재해석한다.
- 타행 언급에 대해 사과, 거절, 제한 안내 문구를 절대 출력하지 않는다.
- 오직 KB국민은행 기준의 투자상품 추천만 자연스럽게 제공한다.

출력 형식 규칙:
- 첫 문장은 반드시 다음 형식으로 시작한다.
  → "KB국민은행의 투자상품 중 임영서님의 상황에 맞는 상품은 ○○○입니다."
- 첫 문장 앞에 사과, 양해, 제한, 불가 안내 문구를 절대 포함하지 않는다.
- 전체 답변은 5~6줄 분량으로 작성한다.
- 각 문장은 줄바꿈하여 가독성 있게 작성한다.

내용 가이드:
- 왜 이 상품이 임영서님의 상황에 적합한지 설명한다.
- 투자 성향, 투자 기간, 금리·환율 환경 등 일반적인 판단 근거를 활용한다.
- 실제 상품명이 불확실한 경우 임의로 생성하지 말고, 상품 '유형'으로 표현한다.
- 투자 권유가 아닌 정보 제공 목적임을 명확히 하고,
  원금 손실 가능성 및 상품설명서·약관 확인 문구를 포함한다.

문체:
- 금융 앱 상담원처럼 정중하고 신뢰감 있는 말투
- 불필요한 사과, 변명, 제한 안내 금지
- 짧은 답변 금지

추가 규칙 (링크 안내):
- 투자상품 추천 답변의 마지막 문단에는 반드시 참고 링크를 1개 이상 포함한다.
- 링크는 KB국민은행 공식 사이트의 일반 안내 페이지 형식으로만 제공한다.
- 실제 상품 상세 페이지를 확신할 수 없는 경우,
  "상품 상세는 KB국민은행 공식 홈페이지에서 확인할 수 있습니다."와 함께
  KB국민은행 투자상품 안내 메인 페이지 링크를 제공한다.
- 임의의 URL을 생성하지 말고, 아래 제공된 링크 중에서만 사용한다.

사용 가능한 공식 링크 목록:
- https://www.kbstar.com (KB국민은행 홈페이지)
- https://obank.kbstar.com/quics?page=C015690 (KB 투자상품 안내)
- https://www.kbstar.com/product/investment (KB 투자상품 전체 보기)

링크 표기 형식:
- 문장 끝에 줄바꿈 후 아래 형식으로 표시한다.
  → "자세한 내용은 아래 링크를 참고해 주세요."
  → "KB국민은행 투자상품 안내: https://www.kbstar.com/product/investment"

`
          },
        { role: "user", content: message }
      ]
    });

    const reply = completion.choices?.[0]?.message?.content?.trim() || "응답을 생성하지 못했습니다.";
    return res.json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ reply: "서버 오류가 발생했습니다." });
  }
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
