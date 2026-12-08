import { Config } from "effect";

export const ServerConfig = Config.all({
	siteUrl: Config.String("SITE_URL"),
	authSecret: Config.Redacted("BETTER_AUTH_SECRET"),
	authUrl: Config.String("BETTER_AUTH_URL"),
});
