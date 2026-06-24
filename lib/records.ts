import { loadLocalRecords, saveLocalRecords } from "./storage";
import { isSupabaseConfigured, supabase } from "./supabase";
import type { PromotionRecord } from "./types";

type DatabaseRecord = {
  id: string;
  title: string;
  category: string;
  input_data: PromotionRecord["input"];
  result_text: string;
  status: PromotionRecord["status"];
  memo: string;
  created_at: string;
  updated_at: string;
};

function fromDatabase(record: DatabaseRecord): PromotionRecord {
  return {
    id: record.id,
    title: record.title,
    category: record.category,
    input: record.input_data,
    resultText: record.result_text,
    status: record.status,
    memo: record.memo,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function toDatabase(record: PromotionRecord) {
  return {
    id: record.id,
    title: record.title,
    category: record.category,
    input_data: record.input,
    result_text: record.resultText,
    status: record.status,
    memo: record.memo,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  };
}

export const storageMode = isSupabaseConfigured ? "supabase" : "local";

export async function fetchRecords(): Promise<PromotionRecord[]> {
  if (!supabase) return loadLocalRecords();
  const { data, error } = await supabase
    .from("promotion_records")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as DatabaseRecord[]).map(fromDatabase);
}

export async function createRecord(record: PromotionRecord): Promise<PromotionRecord> {
  if (!supabase) {
    const records = [record, ...loadLocalRecords()];
    saveLocalRecords(records);
    return record;
  }
  const { data, error } = await supabase
    .from("promotion_records")
    .insert(toDatabase(record))
    .select()
    .single();
  if (error) throw error;
  return fromDatabase(data as DatabaseRecord);
}

export async function changeRecordStatus(
  id: string,
  status: PromotionRecord["status"],
): Promise<void> {
  if (!supabase) {
    saveLocalRecords(
      loadLocalRecords().map((record) =>
        record.id === id ? { ...record, status, updatedAt: new Date().toISOString() } : record,
      ),
    );
    return;
  }
  const { error } = await supabase
    .from("promotion_records")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function removeRecord(id: string): Promise<void> {
  if (!supabase) {
    saveLocalRecords(loadLocalRecords().filter((record) => record.id !== id));
    return;
  }
  const { error } = await supabase.from("promotion_records").delete().eq("id", id);
  if (error) throw error;
}
