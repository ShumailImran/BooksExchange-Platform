export type UserRole = "member" | "moderator" | "admin";

export interface ILocation {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
  cityName: string;
}

export interface IWishlistItem {
  bookId: string;
  addedAt: Date;
}

export interface IUser {
  _id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  pointsBalance: number;       // default: 50
  avatarUrl?: string;
  bio?: string;
  location?: ILocation;
  wishlist: IWishlistItem[];
  blockedUsers?: string[];
  preferences?: { notifyOnExchange: boolean; notifyOnMessage: boolean };
  isVerified: boolean;
  isBanned: boolean;
  dailyPointsDate?: string;
  dailyPointsEarned?: number;
  createdAt: Date;
  updatedAt: Date;
}

export type PublicUser = Pick<IUser, "_id" | "username" | "avatarUrl" | "bio" | "location" | "pointsBalance" | "createdAt">;

