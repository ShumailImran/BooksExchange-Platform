import { IUser } from "./user";

export interface INotificationBackend {
  _id: string;
  userId: IUser | string;
  title: string;
  message: string;
  type: "exchange" | "points" | "system" | "forum" | "chat";
  link?: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}
