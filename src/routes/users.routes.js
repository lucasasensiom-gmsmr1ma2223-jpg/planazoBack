const router = require("express").Router();
const { auth } = require("../middlewares/auth");
const c = require("../controllers/users.controller");

router.get("/me", auth, c.me);

module.exports = router;