export type DisputeStatus =
  | "open"
  | "under_review"
  | "resolved_in_favor_of_initiator"
  | "resolved_in_favor_of_accused"
  | "dismissed";

export type DisputeReason =
  | "book_not_received"
  | "condition_mismatch"
  | "fraudulent_listing"
  | "points_not_credited"
  | "other";

export interface IDisputeEvidence {
  type: "image" | "text";
  url?: string;
  description?: string;
  submittedBy: string;
  submittedAt: Date;
}

export interface IDispute {
  _id: string;
  bookId: string;              // ref: IBook._id
  transactionId: string;
  initiatorId: string;         // ref: IUser._id
  accusedId: string;           // ref: IUser._id
  reason: DisputeReason;
  description: string;
  evidence: IDisputeEvidence[];
  status: DisputeStatus;
  moderatorId?: string;        // assigned mod
  aiAssessmentNotes?: string;  // AI-generated assessment
  resolution?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

