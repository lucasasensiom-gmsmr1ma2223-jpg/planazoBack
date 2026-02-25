const { verifyJwt } = require("../utils/tokens");
const { httpError } = require("../utils/httpError");
const User = require("../models/User");

async function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next(httpError(401, "No autorizado"));

  try {
    const payload = verifyJwt(token);
    const user = await User.findById(payload.sub).select("-passwordHash");
    if (!user) return next(httpError(401, "Token inválido"));
    req.user = user;
    next();
  } catch {
    next(httpError(401, "Token inválido o expirado"));
  }
}

module.exports = { auth };