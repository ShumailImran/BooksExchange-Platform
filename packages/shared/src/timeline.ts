/**
 * ITimelineNode is deliberately decoupled from IUser._id.
 * readerName is stored as a plain string snapshot so book history
 * survives account deletion.
 */
export interface ITimelineNode {
  nodeId: string;              // nanoid
  readerName: string;          // snapshot â€” NOT a User ref
  readerAvatarUrl?: string;    // snapshot at time of exchange
  city: string;
  country: string;
  durationWeeks: number;
  notes?: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  timestamp: Date;
}

export interface IBookHistory {
  _id: string;
  bookId: string;              // ref: IBook._id
  digitalIdentityToken: string;
  timeline: ITimelineNode[];
  totalReaders: number;
  totalCountriesReached: string[];
  createdAt: Date;
  updatedAt: Date;
}

