export type BookCondition = "New" | "Like New" | "Good" | "Fair" | "Poor";
export type BookStatus = "Available" | "Requested" | "In-Transit" | "Exchanged";

export interface IBook {
  _id: string;
  title: string;
  author: string;
  genre: string[];
  description: string;
  condition: BookCondition;
  images: string[];                 // CDN URLs
  ownerId: string;                  // ref: IUser._id
  location: { city: string; country: string };
  digitalIdentityToken: string;     // UUID / nanoid — used for QR code
  pointValue: number;
  status: BookStatus;
  isbn?: string;
  publishedYear?: number;
  language: string;
  pageCount?: number;
  tags: string[];
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

