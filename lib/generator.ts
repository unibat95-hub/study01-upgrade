import type { ProductInput } from "./types";

function cleanLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]\s*|\d+[.)]\s*)/, "").trim().replace(/\.$/, ""))
    .filter(Boolean);
}

function tonePhrases(tone: ProductInput["tone"]) {
  const phrases = {
    "친근하고 자연스럽게": ["부담 없이 만나보세요", "일상에 자연스럽게 더해 보세요"],
    "깔끔하고 전문적으로": ["필요한 정보를 간결하게 담았습니다", "합리적인 선택을 확인해 보세요"],
    "따뜻하고 감성적으로": [
      "평범한 하루에 작은 즐거움을 더해 보세요",
      "정성스러운 선택을 전합니다",
    ],
    "활기차고 밝게": ["지금 가볍게 시작해 보세요", "기분 좋은 변화를 만나보세요"],
  } as const;
  return phrases[tone];
}

export function generatePromotion(input: ProductInput) {
  const name = input.productName.trim();
  const category = input.category.trim() || "상품";
  const price = input.price.trim() || "판매처에서 가격을 확인해 주세요";
  const customer = input.customer.trim() || "새로운 상품을 찾는 고객";
  const benefit = input.benefit.trim() || "일상에서 편리하게 활용할 수 있는 점";
  const channel = input.channel.trim() || "판매 채널";
  const features = cleanLines(input.features);
  const featureSentence = features.slice(0, 3).join(", ") || "꼼꼼하게 준비한 구성";
  const featureBullets = features.length
    ? features.map((feature) => `- ${feature}`).join("\n")
    : "- 상세 특징을 확인해 주세요.";
  const extra = cleanLines(input.sourceText).slice(0, 2).join(" ");
  const [callout, closing] = tonePhrases(input.tone);

  const longExtra =
    input.length === "길게"
      ? `\n\n${name}은 과장된 설명보다 실제 특징과 활용 정보를 분명하게 전달하는 데 중점을 두었습니다. 구매 전 가격, 구성, 배송 및 보관 조건을 확인해 주세요.`
      : "";
  const extraLine = extra ? `\n추가 안내: ${extra}` : "";
  const extraBullet = extra ? `\n- 참고 사항: ${extra}` : "";

  return `# ${name} 홍보글 초안

## 제목 후보
1. ${name}, 일상에 꼭 맞는 ${category}
2. ${customer}을 위한 ${name}
3. ${benefit} — ${name}

## 짧은 홍보글
${name}을 소개합니다. ${featureSentence}이 특징이며, 특히 ‘${benefit}’이라는 장점을 중요하게 생각하는 분께 잘 어울립니다. ${price}. ${channel}에서 ${callout}.

## 긴 홍보글
${customer}을 위해 준비한 ${name}입니다.

${featureSentence}을 중심으로 소개하며, 핵심 장점은 ‘${benefit}’입니다. 사용할 때 필요한 정보가 한눈에 들어오도록 구성했으며, 구매 전 상품의 세부 조건도 쉽게 확인할 수 있습니다.

주요 특징
${featureBullets}

가격 및 혜택: ${price}
판매 채널: ${channel}${extraLine}${longExtra}

${closing}.

## 문자·카톡용 문구
[${name}] ${featureSentence}. ${price}. ${channel}에서 확인해 주세요. ※ 구성·가격은 구매 전 최종 확인

## 상세페이지·블로그용 소개문
### ${name}, 이런 분께 추천합니다

${customer}이라면 상품을 고를 때 ‘${benefit}’이라는 장점을 눈여겨볼 수 있습니다. ${name}은 ${featureSentence}을 담은 ${category}입니다.

#### 핵심 포인트
${featureBullets}

#### 구매 정보
- 가격/혜택: ${price}
- 판매 채널: ${channel}${extraBullet}

구매 전 상품명, 가격, 구성, 배송 조건과 표시사항을 다시 확인해 주세요.

## 발행 전 확인 체크리스트
- [ ] 상품명·종류·가격과 할인 조건이 정확한가?
- [ ] 용량, 구성, 배송, 보관 정보가 실제 상품과 일치하는가?
- [ ] 재고 소진, 행사 기간 등 제한 조건이 빠지지 않았는가?
- [ ] 효능·치료·건강 관련 내용을 사실 이상으로 단정하지 않았는가?
- [ ] 판매 채널과 브랜드 말투에 맞게 최종 수정했는가?
- [ ] 문자 발송 전 연락처와 개인정보를 사람이 확인했는가?

> 안내: 이 초안은 규칙 기반으로 생성되었습니다. 가격, 원재료, 효능, 배송 조건 등은 반드시 실제 자료와 대조해 주세요.`;
}
