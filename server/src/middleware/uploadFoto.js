import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (file.mimetype !== "image/jpeg") {
      return callback(new Error("Format foto harus JPG atau JPEG"));
    }

    callback(null, true);
  },
});

export const prosesUploadFoto = (req, res, next) => {
  upload.single("foto")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Ukuran foto maksimal 5 MB"
            : error.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Pilih foto terlebih dahulu",
      });
    }

    next();
  });
};
