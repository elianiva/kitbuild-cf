import { createClient } from "@libsql/client";
import { drizzle as drizzleD1 } from "drizzle-orm/d1";
import { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import { Config, Effect, Layer, Redacted } from "effect";

import { Database } from "./effect-drizzle";

// @libsql/client requires a scheme on the URL. Accept both `file:...` and bare
// paths (normalized to `file:` URLs).
const toLibsqlUrl = (databaseUrl: string) =>
	/^[A-Za-z][A-Za-z.+-]*:/.test(databaseUrl) ? databaseUrl : `file:${databaseUrl}`;

const libsql = (url: string, authToken?: string) =>
	Layer.effect(
		Database,
		Effect.sync(() => drizzleLibsql(createClient({ url, authToken }))),
	);

// Cloudflare D1, bound as `DB` (see alchemy.run.ts).
const D1 = Layer.effect(
	Database,
	Effect.promise(() => import("cloudflare:workers")).pipe(
		Effect.map(({ env }) => drizzleD1((env as unknown as { DB: D1Database }).DB)),
	),
);

// SQLite file (Docker, seed scripts) or a Turso database (export scripts).
const Libsql = Layer.unwrap(
	Effect.gen(function* () {
		const url = toLibsqlUrl(yield* Config.String("TURSO_DATABASE_URL"));
		const authToken = yield* Config.Redacted("TURSO_AUTH_TOKEN").pipe(
			Config.option,
			Effect.map((token) =>
				token._tag === "Some" ? Redacted.value(token.value) : undefined,
			),
		);
		return libsql(url, authToken || undefined);
	}),
);

/** D1 inside a Worker; `DATABASE_MODE=local|remote` selects libsql instead. */
export const DatabaseLive = Layer.unwrap(
	Effect.gen(function* () {
		const mode = yield* Config.String("DATABASE_MODE").pipe(Effect.orElseSucceed(() => "d1"));
		yield* Effect.log(`Using ${mode === "d1" ? "Cloudflare D1" : `libsql (${mode})`} database`);
		return mode === "d1" ? D1 : Libsql;
	}),
);

export const DatabaseTest = libsql("file:test.db");

export { Database };
