const multer = require("multer");
const { cloudinary } = require("../config/cloudinary");
const { env } = require("../config/env");
const { asyncHandler } = require("../utils/asyncHandler");
const { httpError } = require("../utils/httpError");

const upload = multer({ storage: multer.memoryStorage() });

function fileToDataUri(file) {
  const base64 = file.buffer.toString("base64");
  return `data:${file.mimetype};base64,${base64}`;
}

const uploadImage = [
  upload.single("image"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw httpError(400, "Falta imagen");

    if (!env.cloudinary.cloudName) {
      // fallback sin Cloudinary (para que no te bloquee)
      return res.json({
        url: "https://picsum.photos/seed/planazo-upload/900/600",
        publicId: "mock_public_id"
      });
    }

    const result = await cloudinary.uploader.upload(fileToDataUri(req.file), {
      folder: env.cloudinary.folder,
      resource_type: "image"
    });

    res.json({ url: result.secure_url, publicId: result.public_id });
  })
];

module.exports = { uploadImage };