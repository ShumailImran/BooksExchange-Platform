import { Request, Response, NextFunction } from "express";
import { ExchangePoint } from "../models/ExchangePoint";
import { AuthRequest } from "../middlewares/auth";
import { User } from "../models/User";
import { Notification } from "../models/Notification";

// GET /api/exchange-points — Get Nearby Exchange Points / Stalls (Public - Approved & Active only)
export const getExchangePoints = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { lng, lat, distanceKm = 50 } = req.query;

    const query: any = { isActive: true, status: "approved" };

    if (lng && lat) {
      query.location = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng as string), parseFloat(lat as string)],
          },
          $maxDistance: Number(distanceKm) * 1000,
        },
      };
    }

    const points = await ExchangePoint.find(query)
      .populate("creatorId", "username email avatarUrl")
      .limit(50);

    res.json({ exchangePoints: points });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/exchange-points/:id — Get Single Exchange Stall Details
export const getExchangePointById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const point = await ExchangePoint.findById(id).populate("creatorId", "username email avatarUrl");

    if (!point) {
      res.status(404).json({ message: "Exchange stall not found." });
      return;
    }

    res.json({ exchangePoint: point });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/exchange-points/my-stalls — Get User's Created Stalls
export const getMyExchangePoints = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stalls = await ExchangePoint.find({ creatorId: req.userId })
      .sort({ createdAt: -1 });

    res.json({ exchangePoints: stalls });
  } catch (error: any) {
    next(error);
  }
};

// PUT /api/exchange-points/my-stalls/:id — Stall Owner Update (Operating hours, temporary closures, notice, contact)
export const updateMyExchangePoint = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const {
      timing,
      isTemporarilyClosed,
      closureNotice,
      description,
      contactDetails,
      openingHours,
    } = req.body;

    const point = await ExchangePoint.findById(id);
    if (!point) {
      res.status(404).json({ message: "Exchange stall not found" });
      return;
    }

    // Must be creator or admin
    if (point.creatorId.toString() !== req.userId && req.userRole !== "admin") {
      res.status(403).json({ message: "You do not have permission to manage this stall." });
      return;
    }

    // If stall is pending review, allow owner to update basic info as well
    if (point.status === "pending") {
      const { name, address, city, country, coordinates } = req.body;
      if (name) point.name = name;
      if (address) point.address = address;
      if (city) point.city = city;
      if (country) point.country = country;
      if (coordinates && Array.isArray(coordinates) && coordinates.length === 2) {
        point.location = {
          type: "Point",
          coordinates: [Number(coordinates[0]), Number(coordinates[1])],
        };
      }
    }

    if (description !== undefined) point.description = description;
    if (isTemporarilyClosed !== undefined) point.isTemporarilyClosed = Boolean(isTemporarilyClosed);
    if (closureNotice !== undefined) point.closureNotice = closureNotice;

    if (timing !== undefined) {
      point.timing = timing;
      const formatted = formatTimingString(timing);
      if (formatted) {
        point.openingHours = formatted;
      }
    } else if (openingHours !== undefined) {
      point.openingHours = openingHours;
    }

    if (contactDetails !== undefined) {
      point.contactDetails = {
        email: contactDetails.email ?? point.contactDetails?.email,
        phone: contactDetails.phone ?? point.contactDetails?.phone,
        website: contactDetails.website ?? point.contactDetails?.website,
        instagramHandle: contactDetails.instagramHandle ?? point.contactDetails?.instagramHandle,
      };
    }

    await point.save();
    await point.populate("creatorId", "username email avatarUrl");

    res.json({ message: "Stall updated successfully!", exchangePoint: point });
  } catch (error: any) {
    next(error);
  }
};

// DELETE /api/exchange-points/my-stalls/:id — Submitter Withdraw Pending Stall
export const withdrawMyExchangePoint = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const point = await ExchangePoint.findById(id);

    if (!point) {
      res.status(404).json({ message: "Stall not found." });
      return;
    }

    if (point.creatorId.toString() !== req.userId && req.userRole !== "admin") {
      res.status(403).json({ message: "You do not have permission to withdraw this stall." });
      return;
    }

    if (point.status !== "pending" && req.userRole !== "admin") {
      res.status(400).json({
        message: "Only pending stall submissions can be withdrawn directly. Please contact an administrator to remove an approved stall.",
      });
      return;
    }

    await ExchangePoint.findByIdAndDelete(id);

    res.json({ message: "Stall submission withdrawn successfully." });
  } catch (error: any) {
    next(error);
  }
};

function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in metres
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

function formatTimingString(timing?: { days?: string; customDays?: string[]; from?: string; to?: string }): string | undefined {
  if (!timing || !timing.from || !timing.to) return undefined;
  let dayLabel = "Everyday";
  if (timing.days === "weekdays") dayLabel = "Mon - Fri";
  else if (timing.days === "weekends") dayLabel = "Sat - Sun";
  else if (timing.days === "custom" && timing.customDays && timing.customDays.length > 0) {
    dayLabel = timing.customDays.join(", ");
  }
  return `${dayLabel}: ${timing.from} - ${timing.to}`;
}

// POST /api/exchange-points — Register New Physical Exchange Stall
export const createExchangePoint = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      name,
      description,
      coordinates,
      address,
      city,
      country,
      contactDetails,
      openingHours,
      timing,
      imageUrl,
    } = req.body;

    // 1. Baseline Trust Check
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(401).json({ message: "User account not found." });
      return;
    }
    if (user.isBanned) {
      res.status(403).json({ message: "Your account is suspended. You cannot register community stalls." });
      return;
    }

    if (!name || !coordinates || coordinates.length !== 2) {
      res.status(400).json({ message: "Name and valid coordinates [longitude, latitude] are required." });
      return;
    }

    // 2. Anti-Spam Gate: Enforce Max 1 Active Pending Stall per user
    const existingPending = await ExchangePoint.findOne({
      creatorId: req.userId,
      status: "pending",
    });
    if (existingPending) {
      res.status(409).json({
        message: `You already have a stall submission ("${existingPending.name}") under review. Please wait for our team to verify it before submitting another.`,
        existingStall: {
          id: existingPending._id,
          name: existingPending.name,
          createdAt: existingPending.createdAt,
        },
      });
      return;
    }

    const lng = Number(coordinates[0]);
    const lat = Number(coordinates[1]);

    // 3. Proximity / Duplicate Detection: Check for stalls within 100 meters
    let potentialDuplicate: { stallId: any; stallName: string; distanceMeters: number } | undefined = undefined;
    try {
      const nearbyStall = await ExchangePoint.findOne({
        creatorId: { $ne: req.userId },
        status: { $in: ["approved", "pending"] },
        location: {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: [lng, lat],
            },
            $maxDistance: 100, // 100 meters
          },
        },
      });

      if (nearbyStall) {
        const nearbyCoords = nearbyStall.location.coordinates;
        const dist = calculateDistanceMeters(lat, lng, nearbyCoords[1], nearbyCoords[0]);
        potentialDuplicate = {
          stallId: nearbyStall._id,
          stallName: nearbyStall.name,
          distanceMeters: dist,
        };
      }
    } catch (geoErr) {
      console.warn("Proximity duplicate check skipped:", geoErr);
    }

    const calculatedHours = openingHours || formatTimingString(timing) || "Hours not specified";

    const newPoint = await ExchangePoint.create({
      creatorId: req.userId,
      name,
      description,
      location: {
        type: "Point",
        coordinates: [lng, lat],
      },
      address,
      city,
      country,
      contactDetails: contactDetails || {},
      openingHours: calculatedHours,
      timing: timing || undefined,
      isTemporarilyClosed: false,
      closureNotice: "",
      imageUrl,
      activeBooksCount: 0,
      isActive: true,
      isVerified: false,
      status: "pending",
      potentialDuplicate: potentialDuplicate || undefined,
    });

    // Notify admins with duplicate context if flagged
    const admins = await User.find({ role: "admin" });
    const duplicateNote = potentialDuplicate
      ? ` ⚠️ Proximity alert: ~${potentialDuplicate.distanceMeters}m from "${potentialDuplicate.stallName}".`
      : "";
    const notifications = admins.map(admin => ({
      userId: admin._id,
      title: "New Stall Registration",
      message: `A new stall "${newPoint.name}" has been submitted and is awaiting approval.${duplicateNote}`,
      type: "system",
      link: "/admin/exchange-points",
    }));
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      message: "Exchange point stall created successfully! Pending admin approval.",
      exchangePoint: newPoint,
      potentialDuplicate,
    });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/exchange-points/admin — Admin Fetch Stalls with Status Filter & Summary Counts
export const getAdminExchangePoints = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.query;

    const query: any = {};
    if (status && status !== "all") {
      query.status = status;
    }

    const [points, pendingCount, approvedCount, rejectedCount, totalCount] = await Promise.all([
      ExchangePoint.find(query)
        .populate("creatorId", "username email avatarUrl")
        .sort({ createdAt: -1 }),
      ExchangePoint.countDocuments({ status: "pending" }),
      ExchangePoint.countDocuments({ status: "approved" }),
      ExchangePoint.countDocuments({ status: "rejected" }),
      ExchangePoint.countDocuments(),
    ]);

    res.json({
      exchangePoints: points,
      counts: {
        pendingCount,
        approvedCount,
        rejectedCount,
        totalCount,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

// PATCH /api/exchange-points/admin/:id/status — Admin Quick Status Update
export const updateExchangePointStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    if (!["pending", "approved", "rejected"].includes(status)) {
      res.status(400).json({ message: "Invalid status update. Allowed: pending, approved, rejected." });
      return;
    }

    const updateQuery: any = { $set: { status } };
    if (status === "approved") {
      updateQuery.$set.isVerified = true;
      updateQuery.$unset = { rejectionReason: "" };
    } else if (status === "rejected") {
      updateQuery.$set.isVerified = false;
      updateQuery.$set.isActive = false;
      if (rejectionReason) {
        updateQuery.$set.rejectionReason = rejectionReason;
      }
    }

    const point = await ExchangePoint.findByIdAndUpdate(
      id,
      updateQuery,
      { new: true }
    ).populate("creatorId", "username email avatarUrl");

    if (!point) {
      res.status(404).json({ message: "Exchange point not found" });
      return;
    }

    // Notify the creator with specific actionable context
    let notifMessage = `Your community stall "${point.name}" has been marked as ${status}.`;
    if (status === "approved") {
      notifMessage = `Congratulations! Your community stall "${point.name}" has been approved and is now live on the BooksExchange map.`;
    } else if (status === "rejected") {
      notifMessage = rejectionReason
        ? `Your community stall "${point.name}" was not approved: ${rejectionReason}`
        : `Your community stall "${point.name}" was not approved by moderators.`;
    }

    await Notification.create({
      userId: (point.creatorId as any)._id || point.creatorId,
      title: `Stall ${status === "approved" ? "Approved" : status === "rejected" ? "Rejected" : "Updated"}`,
      message: notifMessage,
      type: "system",
      link: `/stalls`,
    });

    res.json({ message: `Exchange point status updated to ${status}`, exchangePoint: point });
  } catch (error: any) {
    next(error);
  }
};

// PUT /api/exchange-points/admin/:id — Admin Full Stall Update
export const updateExchangePointAdmin = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      coordinates,
      address,
      city,
      country,
      contactDetails,
      openingHours,
      timing,
      isTemporarilyClosed,
      closureNotice,
      imageUrl,
      status,
      isVerified,
      isActive,
    } = req.body;

    const existingPoint = await ExchangePoint.findById(id);
    if (!existingPoint) {
      res.status(404).json({ message: "Exchange point not found" });
      return;
    }

    const prevStatus = existingPoint.status;

    if (name !== undefined) existingPoint.name = name;
    if (description !== undefined) existingPoint.description = description;
    if (address !== undefined) existingPoint.address = address;
    if (city !== undefined) existingPoint.city = city;
    if (country !== undefined) existingPoint.country = country;
    if (isTemporarilyClosed !== undefined) existingPoint.isTemporarilyClosed = Boolean(isTemporarilyClosed);
    if (closureNotice !== undefined) existingPoint.closureNotice = closureNotice;
    if (timing !== undefined) {
      existingPoint.timing = timing;
      const formatted = formatTimingString(timing);
      if (formatted) existingPoint.openingHours = formatted;
    } else if (openingHours !== undefined) {
      existingPoint.openingHours = openingHours;
    }
    if (imageUrl !== undefined) existingPoint.imageUrl = imageUrl;
    if (isVerified !== undefined) existingPoint.isVerified = Boolean(isVerified);
    if (isActive !== undefined) existingPoint.isActive = Boolean(isActive);

    if (coordinates && Array.isArray(coordinates) && coordinates.length === 2) {
      existingPoint.location = {
        type: "Point",
        coordinates: [Number(coordinates[0]), Number(coordinates[1])],
      };
    }

    if (contactDetails !== undefined) {
      existingPoint.contactDetails = {
        email: contactDetails.email ?? existingPoint.contactDetails?.email,
        phone: contactDetails.phone ?? existingPoint.contactDetails?.phone,
        website: contactDetails.website ?? existingPoint.contactDetails?.website,
        instagramHandle: contactDetails.instagramHandle ?? existingPoint.contactDetails?.instagramHandle,
      };
    }

    if (status && ["pending", "approved", "rejected"].includes(status)) {
      existingPoint.status = status;
      if (status === "approved") {
        if (isVerified === undefined) existingPoint.isVerified = true;
        existingPoint.rejectionReason = undefined;
      } else if (status === "rejected") {
        existingPoint.isVerified = false;
        if (req.body.rejectionReason !== undefined) {
          existingPoint.rejectionReason = req.body.rejectionReason;
        }
      }
    }

    await existingPoint.save();
    await existingPoint.populate("creatorId", "username email avatarUrl");

    // If status changed, notify the creator
    if (status && status !== prevStatus) {
      await Notification.create({
        userId: (existingPoint.creatorId as any)._id || existingPoint.creatorId,
        title: `Stall ${status === "approved" ? "Approved" : status === "rejected" ? "Rejected" : "Updated"}`,
        message: `Your community stall "${existingPoint.name}" has been updated by an administrator to ${status}.`,
        type: "system",
        link: `/exchange-points/${existingPoint._id}`,
      });
    }

    res.json({ message: "Exchange point updated successfully by admin", exchangePoint: existingPoint });
  } catch (error: any) {
    next(error);
  }
};

// DELETE /api/exchange-points/admin/:id — Admin Delete Stall
export const deleteExchangePointAdmin = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const point = await ExchangePoint.findByIdAndDelete(id);

    if (!point) {
      res.status(404).json({ message: "Exchange point not found" });
      return;
    }

    // Notify creator
    await Notification.create({
      userId: point.creatorId,
      title: "Stall Removed",
      message: `Your community stall "${point.name}" has been removed by an administrator.`,
      type: "system",
    });

    res.json({ message: "Exchange point deleted successfully by admin" });
  } catch (error: any) {
    next(error);
  }
};
