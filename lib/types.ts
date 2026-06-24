export type Tone =
  | "친근하고 자연스럽게"
  | "깔끔하고 전문적으로"
  | "따뜻하고 감성적으로"
  | "활기차고 밝게";

export type Length = "보통" | "길게";

export type ProductInput = {
  productName: string;
  category: string;
  features: string;
  price: string;
  customer: string;
  benefit: string;
  channel: string;
  sourceText: string;
  tone: Tone;
  length: Length;
};

export type PromotionRecord = {
  id: string;
  title: string;
  category: string;
  input: ProductInput;
  resultText: string;
  status: "초안" | "검토 완료";
  memo: string;
  createdAt: string;
  updatedAt: string;
};
