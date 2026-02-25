const nodemailer = require("nodemailer");
const { env } = require("./env");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  // Si no hay SMTP, no crashea: simplemente loguearemos “simulado”
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    transporter = null;
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: false,
    auth: { user: env.smtp.user, pass: env.smtp.pass }
  });

  return transporter;
}

async function sendMail({ to, subject, html }) {
  const t = getTransporter();
  if (!t) {
    console.log("📩 (SIMULADO) Email a:", to, "| subject:", subject);
    return;
  }
  await t.sendMail({
    from: env.mailFrom,
    to,
    subject,
    html
  });
}

module.exports = { sendMail };