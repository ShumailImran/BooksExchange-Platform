import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

/**
 * Express router.param callback factory for validating MongoDB ObjectId path parameters.
 * If the parameter value is not a valid 24-hex-char ObjectId, terminates the request
 * with HTTP 400 Bad Request before any controller or route handler executes.
 */
export const validateObjectIdParam = (paramName = "id") => {
  return (_req: Request, res: Response, next: NextFunction, val: string): void => {
    if (!mongoose.isValidObjectId(val)) {
      res.status(400).json({ message: "Invalid resource ID format" });
      return;
    }
    next();
  };
};

/**
 * Route-level middleware to validate one or more ObjectId route parameters in req.params.
 * Defaults to checking req.params.id if no parameter names are provided.
 */
export const validateObjectId = (...paramNames: string[]) => {
  const names = paramNames.length > 0 ? paramNames : ["id"];
  return (req: Request, res: Response, next: NextFunction): void => {
    for (const name of names) {
      const val = req.params[name];
      if (val && !mongoose.isValidObjectId(val)) {
        res.status(400).json({ message: "Invalid resource ID format" });
        return;
      }
    }
    next();
  };
};
