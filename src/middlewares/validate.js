const { httpError } = require("../utils/httpError");

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });
    if (!result.success) {
      const msg = result.error.issues?.[0]?.message || "Datos inválidos";
      return next(httpError(400, msg));
    }
    req.validated = result.data;
    next();
  };
}

module.exports = { validate };