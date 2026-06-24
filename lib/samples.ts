import type { ProductInput } from "./types";

export const samples: Record<string, ProductInput> = {
  "수제 과일청": {
    productName: "햇살담은 수제 레몬청",
    category: "수제 음료 베이스",
    features:
      "국산 레몬을 얇게 손질해 만들었습니다.\n차가운 탄산수와 따뜻한 차에 모두 잘 어울립니다.\n500g 유리병 포장",
    price: "정가 18,000원 / 이번 주 15,900원",
    customer: "집에서 간편하게 홈카페를 즐기고 싶은 고객",
    benefit: "한 병으로 따뜻한 차와 시원한 에이드를 모두 만들 수 있는 활용도",
    channel: "네이버 스마트스토어, 매장",
    sourceText: "보관 방법: 개봉 후 냉장 보관. 배송: 평일 오후 2시 이전 주문 당일 출고.",
    tone: "친근하고 자연스럽게",
    length: "보통",
  },
  "업무용 노트": {
    productName: "하루정리 업무 노트",
    category: "문구·다이어리",
    features:
      "오늘의 핵심 업무 3가지, 시간대별 일정, 메모 공간으로 구성\n180도 펼침 제본\n총 120페이지",
    price: "12,000원 / 2권 구매 시 배송비 무료",
    customer: "할 일을 간결하게 정리하고 싶은 직장인과 프리랜서",
    benefit: "복잡한 일정을 한 페이지에서 확인하기 쉬운 구성",
    channel: "자사 온라인몰, 오프라인 편집숍",
    sourceText: "색상: 크림, 네이비. 크기: 148×210mm. 재고 소진 시 조기 종료될 수 있습니다.",
    tone: "깔끔하고 전문적으로",
    length: "보통",
  },
  "친환경 주방세제": {
    productName: "맑은하루 주방세제",
    category: "생활용품",
    features: "은은한 레몬향\n펌프형 750ml 용기\n리필 파우치 별도 판매",
    price: "본품 9,800원 / 본품+리필 세트 15,500원",
    customer: "매일 쓰는 주방용품을 꼼꼼히 비교하는 가정",
    benefit: "본품 사용 후 리필을 선택할 수 있어 용기 사용을 줄이기 쉬움",
    channel: "온라인 쇼핑몰, 지역 생활협동조합",
    sourceText: "용도: 식기·조리도구 세척용. 사용 전 제품 표시사항을 확인하세요.",
    tone: "따뜻하고 감성적으로",
    length: "길게",
  },
};

export const emptyInput: ProductInput = {
  productName: "",
  category: "",
  features: "",
  price: "",
  customer: "",
  benefit: "",
  channel: "",
  sourceText: "",
  tone: "친근하고 자연스럽게",
  length: "보통",
};
