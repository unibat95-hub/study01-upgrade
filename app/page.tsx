"use client";

import { useEffect, useMemo, useState } from "react";
import { generatePromotion } from "@/lib/generator";
import {
  changeRecordStatus,
  createRecord,
  fetchRecords,
  removeRecord,
  storageMode,
} from "@/lib/records";
import { emptyInput, samples } from "@/lib/samples";
import type { ProductInput, PromotionRecord } from "@/lib/types";

const toneOptions: ProductInput["tone"][] = [
  "친근하고 자연스럽게",
  "깔끔하고 전문적으로",
  "따뜻하고 감성적으로",
  "활기차고 밝게",
];

const navItems = [
  ["workspace", "새 콘텐츠"],
  ["records", "저장 기록"],
] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function safeFilename(name: string) {
  return `${name.replace(/[\\/:*?"<>|]/g, "_") || "상품"}_홍보글_초안.md`;
}

export default function Home() {
  const [activeView, setActiveView] = useState<"workspace" | "records">("workspace");
  const [input, setInput] = useState<ProductInput>(samples["수제 과일청"]);
  const [selectedSample, setSelectedSample] = useState("수제 과일청");
  const [result, setResult] = useState("");
  const [records, setRecords] = useState<PromotionRecord[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [notice, setNotice] = useState("");
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);

  useEffect(() => {
    let active = true;
    fetchRecords()
      .then((savedRecords) => {
        if (active) setRecords(savedRecords);
      })
      .catch(() => {
        if (active) setNotice("저장 기록을 불러오지 못했습니다. 연결 설정을 확인해 주세요.");
      })
      .finally(() => {
        if (active) setIsLoadingRecords(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredRecords = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return records.filter((record) => {
      const matchesQuery =
        !normalized ||
        [record.title, record.category, record.resultText, record.memo]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      const matchesStatus = statusFilter === "전체" || record.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [records, query, statusFilter]);

  const updateField = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
  };

  const loadSample = () => {
    setInput(samples[selectedSample]);
    setResult("");
    showNotice(`‘${selectedSample}’ 샘플을 불러왔습니다.`);
  };

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  const generate = () => {
    if (!input.productName.trim()) {
      showNotice("상품명을 입력해 주세요.");
      return;
    }
    if (!input.features.trim()) {
      showNotice("상품의 주요 특징을 한 가지 이상 입력해 주세요.");
      return;
    }
    setResult(generatePromotion(input));
    showNotice("홍보 콘텐츠 초안을 만들었습니다.");
  };

  const saveRecord = async () => {
    if (!result) {
      showNotice("먼저 홍보 콘텐츠를 만들어 주세요.");
      return;
    }
    const now = new Date().toISOString();
    const record: PromotionRecord = {
      id: crypto.randomUUID(),
      title: input.productName,
      category: input.category || "미분류",
      input,
      resultText: result,
      status: "초안",
      memo: "",
      createdAt: now,
      updatedAt: now,
    };
    try {
      const savedRecord = await createRecord(record);
      setRecords((current) => [savedRecord, ...current]);
      showNotice(storageMode === "supabase" ? "Supabase에 기록을 저장했습니다." : "현재 브라우저에 기록을 저장했습니다.");
    } catch {
      showNotice("기록 저장에 실패했습니다. Supabase 연결과 정책을 확인해 주세요.");
    }
  };

  const openRecord = (record: PromotionRecord) => {
    setInput(record.input);
    setResult(record.resultText);
    setActiveView("workspace");
    showNotice("저장된 기록을 작업 화면에 불러왔습니다.");
  };

  const toggleStatus = async (id: string) => {
    const target = records.find((record) => record.id === id);
    if (!target) return;
    const nextStatus = target.status === "초안" ? "검토 완료" : "초안";
    try {
      await changeRecordStatus(id, nextStatus);
      setRecords((current) =>
        current.map((record) =>
          record.id === id
            ? { ...record, status: nextStatus, updatedAt: new Date().toISOString() }
            : record,
        ),
      );
    } catch {
      showNotice("상태 변경에 실패했습니다.");
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      await removeRecord(id);
      setRecords((current) => current.filter((record) => record.id !== id));
      showNotice("기록을 삭제했습니다.");
    } catch {
      showNotice("기록 삭제에 실패했습니다.");
    }
  };

  const copyResult = async () => {
    await navigator.clipboard.writeText(result);
    showNotice("결과를 클립보드에 복사했습니다.");
  };

  const downloadResult = () => {
    const blob = new Blob(["\ufeff", result], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = safeFilename(input.productName);
    anchor.click();
    URL.revokeObjectURL(url);
    showNotice("Markdown 파일을 내려받았습니다.");
  };

  return (
    <main className="min-h-screen">
      <header className="border-b border-black/5 bg-[#f8f7f2]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 lg:px-8">
          <button className="flex items-center gap-3 text-left" onClick={() => setActiveView("workspace")}>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#176b4d] text-xl text-white">
              ✦
            </span>
            <span>
              <strong className="block text-[1.02rem] tracking-[-0.02em]">카피라이트 스튜디오</strong>
              <small className="text-[#748078]">상품 홍보 콘텐츠 워크스페이스</small>
            </span>
          </button>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="rounded-full border border-[#ced8d1] bg-white px-3 py-1.5 text-xs font-bold text-[#176b4d]">
              {storageMode === "supabase" ? "Supabase 연결됨" : "브라우저 자동 저장"}
            </span>
            <button
              className="secondary px-4 py-2 text-sm"
              onClick={() => {
                setInput(emptyInput);
                setResult("");
                setActiveView("workspace");
              }}
            >
              + 새 작업
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8">
        <aside className="surface h-fit rounded-[24px] p-3 lg:sticky lg:top-6">
          <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {navItems.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setActiveView(key)}
                className={`rounded-2xl px-4 py-3 text-left text-sm font-extrabold transition ${
                  activeView === key
                    ? "bg-[#e7f2ec] text-[#176b4d]"
                    : "text-[#5e6962] hover:bg-[#f2f2ed]"
                }`}
              >
                {key === "workspace" ? "✎ " : "▤ "}
                {label}
                {key === "records" && records.length > 0 && (
                  <span className="float-right rounded-full bg-white px-2 py-0.5 text-xs">{records.length}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="mt-3 hidden rounded-2xl bg-[#19251e] p-4 text-white lg:block">
            <p className="text-xs font-bold text-[#9cc3b1]">QUICK GUIDE</p>
            <p className="mt-2 text-sm leading-6 text-white/80">
              정보를 입력하고 생성한 뒤 결과를 검토하세요. 저장 기록은{" "}
              {storageMode === "supabase" ? "Supabase에 안전하게 보관됩니다." : "이 브라우저에 유지됩니다."}
            </p>
          </div>
        </aside>

        {activeView === "workspace" ? (
          <section>
            <div className="mb-6 flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
              <div>
                <p className="mb-2 text-sm font-black tracking-[0.14em] text-[#176b4d]">CONTENT WORKSPACE</p>
                <h1 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                  상품 정보에서 발행 초안까지
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#68736c]">
                  외부 AI나 유료 API 없이 제목, 홍보글, 메시지와 발행 체크리스트를 한 번에 만듭니다.
                </p>
              </div>
              <div className="flex gap-2">
                <button className="secondary px-4 py-2.5 text-sm" onClick={saveRecord}>
                  기록 저장
                </button>
                <button className="primary px-5 py-2.5 text-sm" onClick={generate}>
                  ✦ 콘텐츠 생성
                </button>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(440px,1.08fr)]">
              <div className="surface rounded-[28px] p-5 sm:p-7">
                <div className="mb-6 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-black tracking-[0.12em] text-[#87918b]">01 / INPUT</p>
                    <h2 className="mt-1 text-xl font-black">상품 정보 입력</h2>
                  </div>
                  <span className="rounded-full bg-[#fff2da] px-3 py-1 text-xs font-bold text-[#9a641b]">
                    * 필수 항목
                  </span>
                </div>

                <div className="mb-6 rounded-2xl border border-[#e2ded2] bg-[#faf8f1] p-4">
                  <label className="label">샘플로 빠르게 시작</label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                      className="field"
                      value={selectedSample}
                      onChange={(event) => setSelectedSample(event.target.value)}
                    >
                      {Object.keys(samples).map((sample) => (
                        <option key={sample}>{sample}</option>
                      ))}
                    </select>
                    <button className="secondary shrink-0 px-4 py-2.5 text-sm" onClick={loadSample}>
                      샘플 불러오기
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="label">상품명 *</span>
                    <input
                      className="field"
                      value={input.productName}
                      onChange={(event) => updateField("productName", event.target.value)}
                      placeholder="예: 햇살담은 수제 레몬청"
                    />
                  </label>
                  <label>
                    <span className="label">상품 종류</span>
                    <input
                      className="field"
                      value={input.category}
                      onChange={(event) => updateField("category", event.target.value)}
                      placeholder="예: 수제 음료 베이스"
                    />
                  </label>
                </div>

                <label className="mt-4 block">
                  <span className="label">주요 특징 *</span>
                  <textarea
                    className="field min-h-32 resize-y"
                    value={input.features}
                    onChange={(event) => updateField("features", event.target.value)}
                    placeholder="특징을 한 줄에 하나씩 입력해 주세요."
                  />
                </label>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="label">가격 또는 할인 정보</span>
                    <input
                      className="field"
                      value={input.price}
                      onChange={(event) => updateField("price", event.target.value)}
                    />
                  </label>
                  <label>
                    <span className="label">대상 고객</span>
                    <input
                      className="field"
                      value={input.customer}
                      onChange={(event) => updateField("customer", event.target.value)}
                    />
                  </label>
                  <label>
                    <span className="label">강조할 장점</span>
                    <textarea
                      className="field min-h-24 resize-y"
                      value={input.benefit}
                      onChange={(event) => updateField("benefit", event.target.value)}
                    />
                  </label>
                  <label>
                    <span className="label">판매 채널</span>
                    <input
                      className="field"
                      value={input.channel}
                      onChange={(event) => updateField("channel", event.target.value)}
                    />
                  </label>
                </div>

                <label className="mt-4 block">
                  <span className="label">기존 상품 정보 또는 참고 메모</span>
                  <textarea
                    className="field min-h-24 resize-y"
                    value={input.sourceText}
                    onChange={(event) => updateField("sourceText", event.target.value)}
                  />
                </label>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="label">원하는 말투</span>
                    <select
                      className="field"
                      value={input.tone}
                      onChange={(event) => updateField("tone", event.target.value as ProductInput["tone"])}
                    >
                      {toneOptions.map((tone) => (
                        <option key={tone}>{tone}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="label">긴 홍보글 길이</span>
                    <select
                      className="field"
                      value={input.length}
                      onChange={(event) => updateField("length", event.target.value as ProductInput["length"])}
                    >
                      <option>보통</option>
                      <option>길게</option>
                    </select>
                  </label>
                </div>
                <button className="primary mt-6 w-full px-5 py-3.5" onClick={generate}>
                  ✦ 홍보 콘텐츠 만들기
                </button>
              </div>

              <div className="surface flex min-h-[760px] flex-col rounded-[28px] p-5 sm:p-7">
                <div className="flex flex-col justify-between gap-3 border-b border-[#e4e4dc] pb-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-black tracking-[0.12em] text-[#87918b]">02 / RESULT</p>
                    <h2 className="mt-1 text-xl font-black">생성 결과</h2>
                  </div>
                  <div className="flex gap-2">
                    <button className="secondary px-3 py-2 text-xs" disabled={!result} onClick={copyResult}>
                      복사
                    </button>
                    <button className="secondary px-3 py-2 text-xs" disabled={!result} onClick={downloadResult}>
                      Markdown 다운로드
                    </button>
                  </div>
                </div>
                {result ? (
                  <>
                    <textarea
                      aria-label="생성 결과"
                      className="result-scroll mt-5 min-h-[620px] flex-1 resize-y rounded-2xl border border-[#d9ddd8] bg-white p-5 text-sm leading-7 outline-none"
                      value={result}
                      onChange={(event) => setResult(event.target.value)}
                    />
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <button className="primary flex-1 px-4 py-3" onClick={saveRecord}>
                        이 결과 저장
                      </button>
                      <button className="secondary px-4 py-3 text-sm" onClick={() => setResult("")}>
                        결과 지우기
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="grid flex-1 place-items-center py-16 text-center">
                    <div>
                      <div className="mx-auto grid h-20 w-20 place-items-center rounded-[28px] bg-[#e7f2ec] text-3xl">
                        ✦
                      </div>
                      <h3 className="mt-5 text-lg font-black">아직 생성된 결과가 없습니다</h3>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-[#748078]">
                        왼쪽에서 상품 정보를 확인한 뒤 콘텐츠 생성 버튼을 누르세요.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section>
            <div className="mb-6">
              <p className="mb-2 text-sm font-black tracking-[0.14em] text-[#176b4d]">RECORD LIBRARY</p>
              <h1 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl">저장한 홍보 콘텐츠</h1>
              <p className="mt-3 text-sm text-[#68736c]">
                {storageMode === "supabase"
                  ? "Supabase에 저장되어 새로고침하거나 다른 기기에서도 다시 불러올 수 있습니다."
                  : "현재 브라우저에 저장된 기록입니다. Supabase 연결 후에는 여러 기기에서 공유할 수 있습니다."}
              </p>
            </div>
            <div className="surface rounded-[28px] p-5 sm:p-7">
              <div className="grid gap-3 border-b border-[#e4e4dc] pb-5 sm:grid-cols-[1fr_180px]">
                <input
                  aria-label="저장 기록 검색"
                  className="field"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="상품명, 카테고리, 결과 내용 검색"
                />
                <select
                  aria-label="상태 필터"
                  className="field"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option>전체</option>
                  <option>초안</option>
                  <option>검토 완료</option>
                </select>
              </div>
              {isLoadingRecords ? (
                <div className="py-20 text-center text-sm font-bold text-[#748078]">
                  저장 기록을 불러오는 중입니다...
                </div>
              ) : filteredRecords.length ? (
                <div className="mt-5 grid gap-3">
                  {filteredRecords.map((record) => (
                    <article
                      key={record.id}
                      className="rounded-2xl border border-[#dde0db] bg-white p-4 transition hover:border-[#9bb6a7] hover:shadow-md"
                    >
                      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="truncate font-black">{record.title}</h2>
                            <span className="rounded-full bg-[#eef1ee] px-2.5 py-1 text-xs font-bold text-[#5c685f]">
                              {record.category}
                            </span>
                            <button
                              onClick={() => toggleStatus(record.id)}
                              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                record.status === "검토 완료"
                                  ? "bg-[#dff2e8] text-[#176b4d]"
                                  : "bg-[#fff0d6] text-[#8a5a16]"
                              }`}
                            >
                              {record.status}
                            </button>
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#6d7770]">
                            {record.resultText.replace(/[#>*[\]]/g, " ")}
                          </p>
                          <small className="mt-2 block text-[#929a95]">{formatDate(record.createdAt)}</small>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button className="secondary px-3 py-2 text-xs" onClick={() => openRecord(record)}>
                            다시 열기
                          </button>
                          <button
                            className="rounded-xl border border-[#ead0cb] bg-white px-3 py-2 text-xs font-bold text-[#a44635]"
                            onClick={() => deleteRecord(record.id)}
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center">
                  <p className="text-lg font-black">조건에 맞는 저장 기록이 없습니다</p>
                  <p className="mt-2 text-sm text-[#748078]">새 콘텐츠 화면에서 결과를 만든 뒤 저장해 보세요.</p>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#18251e] px-5 py-3 text-sm font-bold text-white shadow-2xl"
        >
          {notice}
        </div>
      )}
    </main>
  );
}
