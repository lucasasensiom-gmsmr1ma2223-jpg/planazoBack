const { httpError } = require("../utils/httpError");

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(httpError(401, "No autorizado"));
    if (!roles.includes(req.user.role)) return next(httpError(403, "Sin permisos"));
    next();
  };
}

module.exports = { requireRole };