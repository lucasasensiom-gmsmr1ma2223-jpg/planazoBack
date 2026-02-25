const router = require("express").Router();
const { auth } = require("../middlewares/auth");
const { requireRole } = require("../middlewares/requireRole");
const c = require("../controllers/bookings.controller");

router.get("/me", auth, c.myBookings);
router.patch("/:id/cancel", auth, c.cancel);

// opcional admin workflow
router.patch("/:id/confirm", auth, requireRole("admin"), c.confirm);
router.patch("/:id/complete", auth, requireRole("admin"), c.complete);

module.exports = router;