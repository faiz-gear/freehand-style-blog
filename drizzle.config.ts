import { type Config } from "drizzle-kit";

import { getDatabaseUrl } from "~/env";

export default {
  schema: "./src/server/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: getDatabaseUrl(),
  },
  tablesFilter: ["freehand-style-blog_*"],
} satisfies Config;
