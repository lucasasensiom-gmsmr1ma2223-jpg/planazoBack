const router = require("express").Router();
const c = require("../controllers/auth.controller");

router.post("/register", c.register);
router.post("/login", c.login);

router.get("/verify", c.verifyEmail);

router.post("/forgot", c.forgotPassword);
router.post("/reset", c.resetPassword);

module.exports = router;