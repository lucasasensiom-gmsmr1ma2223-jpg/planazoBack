const router = require("express").Router();
const { auth } = require("../middlewares/auth");
const { uploadImage } = require("../controllers/media.controller");

router.post("/upload", auth, uploadImage);

module.exports = router;