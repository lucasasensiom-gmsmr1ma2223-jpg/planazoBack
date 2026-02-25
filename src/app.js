const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const { errorHandler, notFound } = require("./middlewares/errors");

const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const plansRoutes = require("./routes/plans.routes");
const bookingsRoutes = require("./routes/bookings.routes");
const mediaRoutes = require("./routes/media.routes");

function createApp() {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan("dev"));

  app.get("/api/health", (req, res) => res.json({ ok: true, name: "planazo-api" }));

  app.use("/api/auth", authRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/plans", plansRoutes);
  app.use("/api/bookings", bookingsRoutes);
  app.use("/api/media", mediaRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };