import { apiClient as api } from "./client";
import { INotificationBackend } from "@booksexchange/shared";

export const fetchNotifications = async (): Promise<INotificationBackend[]> => {
  const { data } = await api.get("/notifications");
  return data.notifications;
};

export const markNotificationRead = async (id: string): Promise<void> => {
  await api.put(`/notifications/${id}/read`);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await api.put(`/notifications/read-all`);
};
