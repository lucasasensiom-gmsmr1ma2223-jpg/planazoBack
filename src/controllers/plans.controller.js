const Plan = require("../models/Plan");
const Tag = require("../models/Tag");
const Favorite = require("../models/Favorite");
const { asyncHandler } = require("../utils/asyncHandler");
const { httpError } = require("../utils/httpError");
const { buildSort } = require("../utils/apiFeatures");
const { z } = require("zod");

const createPlanSchema = z.object({
  body: z.object({
    title: z.string().min(3),
    summary: z.string().min(10),
    description: z.string().min(20),
    city: z.string().min(2),
    category: z.string().min(2),
    price: z.number().min(0),

    coverUrl: z.string().optional().default(""),
    coverPublicId: z.string().optional().default(""),

    status: z.enum(["draft", "published", "archived"]).optional(),

    capacity: z.number().int().min(1).optional(),
    tags: z.array(z.string()).optional().default([]) // labels
  })
});

const updatePlanSchema = createPlanSchema;

module.exports = {
  list: asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 12)));
    const sort = buildSort((req.query.sort || "newest").toString());

    const filter = { status: "published" };
    if (req.query.city) filter.city = new RegExp(req.query.city.toString(), "i");
    if (req.query.category) filter.category = new RegExp(req.query.category.toString(), "i");

    const [items, total] = await Promise.all([
      Plan.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
      Plan.countDocuments(filter)
    ]);

    res.json({ items, page, limit, total });
  }),

  getById: asyncHandler(async (req, res) => {
    const plan = await Plan.findById(req.params.id).populate("tags");
    if (!plan) throw httpError(404, "Plan no encontrado");

    // Público: solo published visibles (si no eres owner/admin)
    const isOwner = req.user && plan.owner.toString() === req.user._id.toString();
    const isAdmin = req.user && req.user.role === "admin";
    if (plan.status !== "published" && !isOwner && !isAdmin) {
      throw httpError(403, "No tienes acceso a este plan");
    }

    res.json({ plan });
  }),

  create: asyncHandler(async (req, res) => {
    const parsed = createPlanSchema.safeParse({ body: req.body });
    if (!parsed.success) throw httpError(400, parsed.error.issues[0].message);

    const data = parsed.data.body;

    // tags por label -> crea si no existen
    const tagDocs = [];
    for (const label of data.tags || []) {
      const normalized = label.trim().toLowerCase();
      if (!normalized) continue;
      const t = await Tag.findOneAndUpdate(
        { label: normalized },
        { $setOnInsert: { label: normalized } },
        { upsert: true, new: true }
      );
      tagDocs.push(t._id);
    }

    const plan = await Plan.create({
      owner: req.user._id,
      title: data.title,
      summary: data.summary,
      description: data.description,
      city: data.city,
      category: data.category,
      price: data.price,
      coverUrl: data.coverUrl || "",
      coverPublicId: data.coverPublicId || "",

      // ✅ CAMBIO MÍNIMO: si no mandas status, se publica (para que salga en listados)
      status: data.status || "published",

      capacity: data.capacity ?? 20,
      tags: tagDocs
    });

    res.status(201).json({ plan });
  }),

  update: asyncHandler(async (req, res) => {
    const parsed = updatePlanSchema.safeParse({ body: req.body });
    if (!parsed.success) throw httpError(400, parsed.error.issues[0].message);

    const plan = await Plan.findById(req.params.id);
    if (!plan) throw httpError(404, "Plan no encontrado");

    const isOwner = plan.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) throw httpError(403, "No puedes editar este plan");

    const data = parsed.data.body;

    // tags
    const tagDocs = [];
    for (const label of data.tags || []) {
      const normalized = label.trim().toLowerCase();
      if (!normalized) continue;
      const t = await Tag.findOneAndUpdate(
        { label: normalized },
        { $setOnInsert: { label: normalized } },
        { upsert: true, new: true }
      );
      tagDocs.push(t._id);
    }

    Object.assign(plan, {
      title: data.title,
      summary: data.summary,
      description: data.description,
      city: data.city,
      category: data.category,
      price: data.price,
      coverUrl: data.coverUrl || "",
      coverPublicId: data.coverPublicId || "",
      status: data.status || plan.status,
      capacity: data.capacity ?? plan.capacity,
      tags: tagDocs.length ? tagDocs : plan.tags
    });

    await plan.save();
    res.json({ plan });
  }),

  remove: asyncHandler(async (req, res) => {
    const plan = await Plan.findById(req.params.id);
    if (!plan) throw httpError(404, "Plan no encontrado");

    const isOwner = plan.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) throw httpError(403, "No puedes borrar este plan");

    await plan.deleteOne();
    res.json({ message: "Plan eliminado" });
  }),

  toggleFavorite: asyncHandler(async (req, res) => {
    const planId = req.params.id;
    const plan = await Plan.findById(planId);
    if (!plan) throw httpError(404, "Plan no encontrado");

    const exists = await Favorite.findOne({ user: req.user._id, plan: planId });

    if (exists) {
      await exists.deleteOne();
      plan.favoritesCount = Math.max(0, plan.favoritesCount - 1);
      await plan.save();
      return res.json({ favorited: false, favoritesCount: plan.favoritesCount });
    } else {
      await Favorite.create({ user: req.user._id, plan: planId });
      plan.favoritesCount += 1;
      await plan.save();
      return res.json({ favorited: true, favoritesCount: plan.favoritesCount });
    }
  })
};