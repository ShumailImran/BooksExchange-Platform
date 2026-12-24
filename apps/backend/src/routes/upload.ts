import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { cloudinary } from "../config/cloudinary";
import { requireAuth } from "../middlewares/auth";
import { Readable } from "stream";

const router = Router();

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Memory storage — files land in req.files as buffers, never touch disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 1 * 1024 * 1024, // 1 MB per image
    files: 5,                   // max 5 images per upload
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      const err: any = new Error("Invalid file type. Only JPEG, PNG, and WebP images are allowed.");
      err.code = "INVALID_FILE_TYPE";
      return cb(err);
    }
    cb(null, true);
  },
});

/** Upload buffer to Cloudinary via stream */
function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  transformation?: any[]
): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: transformation || [
          { width: 1200, height: 1200, crop: "limit", quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error || !result) {
          console.error("[Cloudinary Upload Error]", error);
          return reject(error || new Error("Cloudinary upload failed — no result returned"));
        }
        resolve({ secure_url: result.secure_url, public_id: result.public_id });
      }
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
}

// POST /api/upload/images — Upload book images to Cloudinary (auth required)
router.post(
  "/images",
  requireAuth,
  upload.array("images", 5),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        res.status(400).json({ message: "No image files provided." });
        return;
      }

      // Upload all files concurrently to Cloudinary
      const results = await Promise.all(
        files.map((file) =>
          uploadToCloudinary(file.buffer, "booksexchange/books")
        )
      );

      const urls = results.map((r) => r.secure_url);

      res.json({
        message: `${urls.length} image(s) uploaded successfully.`,
        urls,
      });
    } catch (error: any) {
      console.error("[Upload Route Error]", error);
      next(error);
    }
  }
);

// POST /api/upload/avatar — Upload user avatar to Cloudinary (auth required)
router.post(
  "/avatar",
  requireAuth,
  upload.single("avatar"),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const file = req.file as Express.Multer.File;

      if (!file) {
        res.status(400).json({ message: "No image file provided." });
        return;
      }

      const result = await uploadToCloudinary(file.buffer, "booksexchange/avatars", [
        { width: 256, height: 256, crop: "fill", gravity: "face", quality: "auto", fetch_format: "auto" },
      ]);

      res.json({
        message: "Avatar uploaded successfully.",
        url: result.secure_url,
      });
    } catch (error: any) {
      console.error("[Upload Avatar Error]", error);
      next(error);
    }
  }
);

export default router;
