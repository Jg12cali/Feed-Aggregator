import { defineConfig } from "drizzle-kit";
import fs from "fs";

function getDbUrl(): string {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  if (fs.existsSync("gatorconfig.json")) {
    const config = JSON.parse(fs.readFileSync("gatorconfig.json", "utf-8")) as {
      db_url?: string;
    };

    if (config.db_url) {
      return config.db_url;
    }
  }

  throw new Error(
    "DATABASE_URL is required. Set it in your environment or create gatorconfig.json.",
  );
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: getDbUrl(),
  },
});
