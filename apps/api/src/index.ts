import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { CatalogService } from "./catalog/service.js";

const config = loadConfig();
const catalog = new CatalogService(config);
catalog.start();

const app = createApp({ config, catalog });

const server = app.listen(config.API_PORT, config.API_HOST, () => {
  console.info(
    `[api] listening on http://${config.API_HOST}:${config.API_PORT} (auth=${config.AUTH_MODE}, catalog=${config.CATALOG_MODE})`,
  );
});

function shutdown() {
  catalog.stop();
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
