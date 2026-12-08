import { Config } from "effect";

export const ServerConfig = Config.all({
	siteUrl: Config.String("SITE_URL"),
	databaseUrl: Config.String("TURSO_DATABASE_URL"),
	dbAuthToken: Config.Redacted("TURSO_AUTH_TOKEN"),
	authSecret: Config.Redacted("BETTER_AUTH_SECRET"),
	authUrl: Config.String("BETTER_AUTH_URL"),
});
