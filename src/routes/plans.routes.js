const router = require("express").Router();
const { auth } = require("../middlewares/auth");
const c = require("../controllers/plans.controller");
const bookings = require("../controllers/bookings.controller");

// listado público
router.get("/", c.list);

// detalle (público pero con reglas si no published)
router.get("/:id", c.getById);

// privadas
router.post("/", auth, c.create);
router.patch("/:id", auth, c.update);
router.delete("/:id", auth, c.remove);

// workflow booking
router.post("/:id/bookings", auth, bookings.createForPlan);

// N-N favorite
router.post("/:id/favorite", auth, c.toggleFavorite);

module.exports = router;