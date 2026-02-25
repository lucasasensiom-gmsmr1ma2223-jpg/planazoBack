const { asyncHandler } = require("../utils/asyncHandler");

module.exports = {
  me: asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
};