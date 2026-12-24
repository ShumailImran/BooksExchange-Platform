import { IUser } from "./user";
import { IBook } from "./book";
import { IExchangePoint } from "./exchangePoint";

export interface IExchange {
  _id: string;
  bookId: IBook | string;
  buyerId: IUser | string;
  sellerId: IUser | string;
  status: "Pending" | "Accepted" | "Declined" | "Dropped_Off" | "Completed" | "Cancelled";
  pointsHeld: number;
  stallId?: IExchangePoint | string;
  createdAt: string;
  updatedAt: string;
}
