const jwt = require("jsonwebtoken");
const { nanoid } = require("nanoid");
const { env } = require("../config/env");

function signJwt(payload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function verifyJwt(token) {
  return jwt.verify(token, env.jwtSecret);
}

function randomToken() {
  return nanoid(48);
}

module.exports = { signJwt, verifyJwt, randomToken };