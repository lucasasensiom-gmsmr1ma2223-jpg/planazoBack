const bcrypt = require("bcrypt");
const User = require("../models/User");
const { asyncHandler } = require("../utils/asyncHandler");
const { httpError } = require("../utils/httpError");
const { signJwt, randomToken } = require("../utils/tokens");
const { sendMail } = require("../config/mailer");
const { env } = require("../config/env");
const { z } = require("zod");

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Nombre muy corto"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "Mínimo 6 caracteres")
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email("Email inválido"),
    password: z.string().min(1, "Falta password")
  })
});

const forgotSchema = z.object({
  body: z.object({
    email: z.string().email("Email inválido")
  })
});

const resetSchema = z.object({
  body: z.object({
    token: z.string().min(10, "Token inválido"),
    newPassword: z.string().min(6, "Mínimo 6 caracteres")
  })
});

module.exports = {
  register: asyncHandler(async (req, res) => {
    const parsed = registerSchema.safeParse({ body: req.body });
    if (!parsed.success) throw httpError(400, parsed.error.issues[0].message);

    const { name, email, password } = parsed.data.body;

    const exists = await User.findOne({ email });
    if (exists) throw httpError(409, "Ese email ya está registrado");

    const passwordHash = await bcrypt.hash(password, 10);

    const emailVerifyToken = randomToken();
    const emailVerifyExpiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "user",
      isEmailVerified: false,
      emailVerifyToken,
      emailVerifyExpiresAt
    });

    const link = `${env.appUrl}/verify?token=${emailVerifyToken}`;
    await sendMail({
      to: user.email,
      subject: "Verifica tu email (Planazo)",
      html: `<p>Hola ${user.name},</p>
             <p>Verifica tu email aquí:</p>
             <p><a href="${link}">${link}</a></p>
             <p>Caduca en 24h.</p>`
    });

    res.status(201).json({
      message: "Cuenta creada. Revisa tu email para verificar.",
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  }),

  login: asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse({ body: req.body });
    if (!parsed.success) throw httpError(400, parsed.error.issues[0].message);

    const { email, password } = parsed.data.body;

    const user = await User.findOne({ email });
    if (!user) throw httpError(401, "Credenciales incorrectas");

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw httpError(401, "Credenciales incorrectas");

    const token = signJwt({ sub: user._id.toString(), role: user.role });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      }
    });
  }),

  verifyEmail: asyncHandler(async (req, res) => {
    const token = (req.query.token || "").toString();
    if (!token) throw httpError(400, "Falta token");

    const user = await User.findOne({ emailVerifyToken: token });
    if (!user) throw httpError(400, "Token inválido");

    if (user.emailVerifyExpiresAt && user.emailVerifyExpiresAt.getTime() < Date.now()) {
      throw httpError(400, "Token expirado");
    }

    user.isEmailVerified = true;
    user.emailVerifyToken = "";
    user.emailVerifyExpiresAt = null;
    await user.save();

    res.json({ message: "Email verificado correctamente" });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const parsed = forgotSchema.safeParse({ body: req.body });
    if (!parsed.success) throw httpError(400, parsed.error.issues[0].message);

    const { email } = parsed.data.body;
    const user = await User.findOne({ email });
    // seguridad: respuesta neutra
    if (!user) return res.json({ message: "Si existe el email, enviaremos instrucciones." });

    const resetToken = randomToken();
    user.resetToken = resetToken;
    user.resetExpiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30min
    await user.save();

    const link = `${env.appUrl}/reset-password?token=${resetToken}`;
    await sendMail({
      to: user.email,
      subject: "Recupera tu contraseña (Planazo)",
      html: `<p>Hola ${user.name},</p>
             <p>Recupera tu contraseña aquí:</p>
             <p><a href="${link}">${link}</a></p>
             <p>Caduca en 30 minutos.</p>`
    });

    res.json({ message: "Si existe el email, enviaremos instrucciones." });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    const parsed = resetSchema.safeParse({ body: req.body });
    if (!parsed.success) throw httpError(400, parsed.error.issues[0].message);

    const { token, newPassword } = parsed.data.body;

    const user = await User.findOne({ resetToken: token });
    if (!user) throw httpError(400, "Token inválido");

    if (user.resetExpiresAt && user.resetExpiresAt.getTime() < Date.now()) {
      throw httpError(400, "Token expirado");
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetToken = "";
    user.resetExpiresAt = null;
    await user.save();

    res.json({ message: "Contraseña actualizada" });
  })
};