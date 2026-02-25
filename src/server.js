const { createApp } = require("./app");
const { connectDB } = require("./config/db");
const { env } = require("./config/env");
const { initCloudinary } = require("./config/cloudinary");

async function main() {
  await connectDB();
  initCloudinary();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`🚀 API en http://localhost:${env.port}/api`);
  });
}

main().catch((err) => {
  console.error("❌ Error fatal:", err);
  process.exit(1);
});