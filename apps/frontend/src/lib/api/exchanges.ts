import { apiClient as api } from "./client";
import { IExchange } from "@booksexchange/shared";

export const fetchExchanges = async (): Promise<IExchange[]> => {
  const { data } = await api.get("/exchanges");
  return data.exchanges;
};

export const acceptExchange = async (id: string): Promise<IExchange> => {
  const { data } = await api.post(`/exchanges/${id}/accept`);
  return data.exchange;
};

export const declineExchange = async (id: string): Promise<IExchange> => {
  const { data } = await api.post(`/exchanges/${id}/decline`);
  return data.exchange;
};

export const dropOffExchange = async (id: string): Promise<IExchange> => {
  const { data } = await api.post(`/exchanges/${id}/dropoff`);
  return data.exchange;
};

export const pickupExchange = async (id: string): Promise<IExchange> => {
  const { data } = await api.post(`/exchanges/${id}/pickup`);
  return data.exchange;
};
