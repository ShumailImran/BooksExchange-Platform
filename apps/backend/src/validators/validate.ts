import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

/**
 * Express middleware factory for Zod schema validation.
 * Validates the specified request property (body or query) and replaces
 * it with the parsed & typed Zod output on success.
 */
export const validate =
  (schema: ZodSchema, source: "body" | "query" = "body") =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const flattened = (result.error as ZodError).flatten();
      res.status(400).json({
        message: "Validation failed",
        errors: flattened.fieldErrors,
      });
      return;
    }

    // Replace with parsed data (coerced types, defaults applied)
    (req as any)[source] = result.data;
    next();
  };
