export interface IContactDetails {
  email?: string;
  phone?: string;
  website?: string;
  instagramHandle?: string;
}

export interface IGeoPoint {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

export interface IStallTiming {
  days: "everyday" | "weekdays" | "weekends" | "custom";
  customDays?: string[];
  from: string; // e.g. "09:00"
  to: string;   // e.g. "18:00"
}

export interface IExchangePoint {
  _id: string;
  creatorId: string;            // ref: IUser._id
  name: string;
  description: string;
  location: IGeoPoint;
  address: string;
  city: string;
  country: string;
  contactDetails: IContactDetails;
  activeBooksCount: number;
  imageUrl?: string;
  openingHours?: string;
  timing?: IStallTiming;
  isTemporarilyClosed?: boolean;
  closureNotice?: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  potentialDuplicate?: {
    stallId: string;
    stallName: string;
    distanceMeters: number;
  };
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

