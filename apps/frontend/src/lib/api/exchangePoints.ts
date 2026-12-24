import { apiClient } from "./client";
import {
  IExchangePointsResponse,
  IExchangePoint,
  IAdminExchangePointsResponse,
  IStallTiming,
} from "@/types";

export interface GetExchangePointsParams {
  lng?: number;
  lat?: number;
  distanceKm?: number;
}

export async function fetchExchangePoints(params: GetExchangePointsParams = {}): Promise<IExchangePointsResponse> {
  const { data } = await apiClient.get<IExchangePointsResponse>("/exchange-points", { params });
  return data;
}

export async function fetchExchangePointById(id: string): Promise<{ exchangePoint: IExchangePoint }> {
  const { data } = await apiClient.get<{ exchangePoint: IExchangePoint }>(`/exchange-points/${id}`);
  return data;
}

export async function fetchMyExchangePoints(): Promise<IExchangePointsResponse> {
  const { data } = await apiClient.get<IExchangePointsResponse>("/exchange-points/my-stalls");
  return data;
}

export interface CreateExchangePointData {
  name: string;
  description?: string;
  coordinates: [number, number];
  address?: string;
  city?: string;
  country?: string;
  contactDetails?: {
    email?: string;
    phone?: string;
    website?: string;
    instagramHandle?: string;
  };
  openingHours?: string;
  timing?: IStallTiming;
  isTemporarilyClosed?: boolean;
  closureNotice?: string;
  imageUrl?: string;
}

export interface UpdateMyExchangePointData {
  name?: string;
  description?: string;
  coordinates?: [number, number];
  address?: string;
  city?: string;
  country?: string;
  timing?: IStallTiming;
  openingHours?: string;
  isTemporarilyClosed?: boolean;
  closureNotice?: string;
  contactDetails?: {
    email?: string;
    phone?: string;
    website?: string;
    instagramHandle?: string;
  };
}

export async function updateMyExchangePoint(
  id: string,
  payload: UpdateMyExchangePointData
): Promise<{ message: string; exchangePoint: IExchangePoint }> {
  const { data } = await apiClient.put(`/exchange-points/my-stalls/${id}`, payload);
  return data;
}

export async function withdrawMyExchangePoint(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete(`/exchange-points/my-stalls/${id}`);
  return data;
}

export interface UpdateExchangePointAdminData extends Partial<CreateExchangePointData> {
  status?: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  isVerified?: boolean;
  isActive?: boolean;
}

export async function createExchangePoint(payload: CreateExchangePointData): Promise<{ message: string; exchangePoint: IExchangePoint }> {
  const { data } = await apiClient.post("/exchange-points", payload);
  return data;
}

export async function getAdminExchangePoints(status: string = "all"): Promise<IAdminExchangePointsResponse> {
  const { data } = await apiClient.get<IAdminExchangePointsResponse>("/exchange-points/admin", {
    params: { status },
  });
  return data;
}

// Backwards compatibility alias
export async function getPendingExchangePoints(): Promise<IAdminExchangePointsResponse> {
  return getAdminExchangePoints("pending");
}

export async function updateExchangePointStatus(
  id: string,
  status: "pending" | "approved" | "rejected",
  rejectionReason?: string
): Promise<{ message: string; exchangePoint: IExchangePoint }> {
  const { data } = await apiClient.patch(`/exchange-points/admin/${id}/status`, { status, rejectionReason });
  return data;
}

export async function updateExchangePointAdmin(
  id: string,
  payload: UpdateExchangePointAdminData
): Promise<{ message: string; exchangePoint: IExchangePoint }> {
  const { data } = await apiClient.put(`/exchange-points/admin/${id}`, payload);
  return data;
}

export async function deleteExchangePointAdmin(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete(`/exchange-points/admin/${id}`);
  return data;
}
