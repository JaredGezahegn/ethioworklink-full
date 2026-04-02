import { app } from "./app.js";
import { env } from "./config/env.js";
import { initializePostgres } from "./postgres/index.js";

async function start(): Promise<void> {
  await initializePostgres();

  app.listen(env.PORT, () => {
    console.log(`EthioWorkLink backend running on http://localhost:${env.PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});
