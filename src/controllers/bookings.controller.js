const Booking = require("../models/Booking");
const Plan = require("../models/Plan");
const { asyncHandler } = require("../utils/asyncHandler");
const { httpError } = require("../utils/httpError");

module.exports = {
  createForPlan: asyncHandler(async (req, res) => {
    const planId = req.params.id;
    const plan = await Plan.findById(planId);
    if (!plan) throw httpError(404, "Plan no encontrado");

    // Regla negocio 1: solo published se puede reservar
    if (plan.status !== "published") throw httpError(400, "Este plan no está disponible");

    // Regla negocio 2: capacidad
    if (plan.bookedCount >= plan.capacity) throw httpError(400, "No quedan plazas");

    // crear booking (index unique evita duplicados)
    let booking;
    try {
      booking = await Booking.create({ user: req.user._id, plan: planId, status: "pending" });
    } catch (e) {
      throw httpError(409, "Ya tienes una reserva para este plan");
    }

    plan.bookedCount += 1;
    await plan.save();

    res.status(201).json({
      booking,
      planTitle: plan.title
    });
  }),

  myBookings: asyncHandler(async (req, res) => {
    const items = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("plan", "title city category price status");

    // Para que el front lo pinte fácil:
    const mapped = items.map((b) => ({
      _id: b._id,
      status: b.status,
      plan: b.plan,
      planTitle: b.plan?.title || ""
    }));

    res.json({ items: mapped });
  }),

  cancel: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw httpError(404, "Reserva no encontrada");

    const isOwner = booking.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) throw httpError(403, "No puedes cancelar esta reserva");

    // Regla negocio 3: solo cancelable si no está completed
    if (booking.status === "completed") throw httpError(400, "No se puede cancelar una reserva completada");
    if (booking.status === "cancelled") return res.json({ booking });

    booking.status = "cancelled";
    await booking.save();

    // devolver plaza
    const plan = await Plan.findById(booking.plan);
    if (plan) {
      plan.bookedCount = Math.max(0, plan.bookedCount - 1);
      await plan.save();
    }

    res.json({ booking });
  }),

  // (Opcional) endpoints de admin para workflow
  confirm: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw httpError(404, "Reserva no encontrada");

    booking.status = "confirmed";
    await booking.save();

    res.json({ booking });
  }),

  complete: asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw httpError(404, "Reserva no encontrada");

    booking.status = "completed";
    await booking.save();

    res.json({ booking });
  })
};