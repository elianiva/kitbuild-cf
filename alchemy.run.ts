import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import { Stage } from "alchemy/Stage";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

/** The production hostname. Only the `prod` stage attaches it. */
const DOMAIN = "kb.elianiva.com";

// Cloudflare Workers Observability. Sampling at 0.1 keeps one request in ten.
const observability = {
	enabled: true,
	headSamplingRate: 0.1,
	logs: { enabled: true, invocationLogs: false, headSamplingRate: 0.1, persist: true },
	traces: { enabled: false },
};

const state = Layer.unwrap(
	Effect.gen(function* () {
		const dev = yield* Alchemy.ALCHEMY_DEV.pipe(Effect.orDie);
		return dev ? Alchemy.localState() : Cloudflare.state();
	}),
);

export default Alchemy.Stack(
	"kitbuild",
	{ providers: Cloudflare.providers(), state },
	Effect.gen(function* () {
		const prod = (yield* Stage) === "prod";
		const siteUrl = prod ? `https://${DOMAIN}` : "http://localhost:5173";

		// Plain SQL copied from drizzle-kit output (`pnpm db:generate`); Alchemy applies new files on deploy.
		const Database = yield* Cloudflare.D1.Database("Database", { migrations: "./migrations" });

		const Website = Cloudflare.Website.Vite("Website", {
			// Better Auth trusts localhost:5173 (see src/lib/auth.ts).
			dev: { port: 5173 },
			env: {
				DB: Database,
				// Uploaded material images. The bucket predates Alchemy, so it is
				// looked up instead of managed: a deploy never creates or deletes it.
				MATERIAL_IMAGES: Cloudflare.R2.Bucket.lookup({ name: "kitbuild-materials" }),
				SITE_URL: siteUrl,
				BETTER_AUTH_URL: siteUrl,
				BETTER_AUTH_SECRET: Config.Redacted("BETTER_AUTH_SECRET"),
			},
			...(prod && { domain: { name: DOMAIN } }),
			compatibility: { date: "2026-10-08" },
			observability,
		});

		const website = yield* Website;
		return { url: website.url };
	}),
);
