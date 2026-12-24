import { apiClient } from "./client";
import type { IDispute as ISharedDispute, DisputeReason, DisputeStatus } from "@booksexchange/shared";
import type { IBook } from "@/types";

export type { DisputeReason, DisputeStatus };

export interface PopulatedDisputeUser {
  _id: string;
  username: string;
  email?: string;
  avatarUrl?: string;
}

export interface IDispute extends Omit<ISharedDispute, "bookId" | "initiatorId" | "accusedId" | "moderatorId"> {
  bookId: string | (Partial<IBook> & { _id: string; title: string; condition?: string; pointValue?: number; images?: string[] });
  initiatorId: string | PopulatedDisputeUser;
  accusedId: string | PopulatedDisputeUser;
  moderatorId?: string | PopulatedDisputeUser;
}

export async function fetchMyDisputes(): Promise<{ disputes: IDispute[] }> {
  const { data } = await apiClient.get<{ disputes: IDispute[] }>("/disputes");
  return data;
}

export async function fetchDisputeById(id: string): Promise<{ dispute: IDispute }> {
  const { data } = await apiClient.get<{ dispute: IDispute }>(`/disputes/${id}`);
  return data;
}

export interface CreateDisputePayload {
  bookId: string;
  accusedId: string;
  transactionId?: string;
  reason: DisputeReason;
  description: string;
  evidence?: { type: "image" | "text"; url?: string; description?: string }[];
}

export async function createDispute(payload: CreateDisputePayload): Promise<{ message: string; dispute: IDispute }> {
  const { data } = await apiClient.post<{ message: string; dispute: IDispute }>("/disputes", payload);
  return data;
}
