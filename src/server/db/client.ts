import { LibsqlClient } from "@effect/sql-libsql";
import { Config, Effect, Layer } from "effect";

import { ServerConfig } from "@/config";

import * as SqliteDrizzle from "./effect-drizzle";

const SqlRemote = Layer.unwrap(
	Effect.gen(function* () {
		const config = yield* ServerConfig;
		return LibsqlClient.layer({
			url: config.databaseUrl,
			authToken: config.dbAuthToken,
			concurrency: 10,
		});
	}),
);

const SqlLocal = Layer.unwrap(
	Effect.gen(function* () {
		const databaseUrl = yield* Config.String("TURSO_DATABASE_URL");
		// @libsql/client requires a scheme on the URL. Accept both `file:...`
		// and bare paths (normalized to `file:` URLs).
		const url = /^[A-Za-z][A-Za-z.+-]*:/.test(databaseUrl)
			? databaseUrl
			: `file:${databaseUrl}`;
		return LibsqlClient.layer({ url });
	}),
);

const SqlTest = LibsqlClient.layer({
	url: "file:test.db",
});

const SqlLive = Layer.unwrap(
	Effect.gen(function* () {
		const mode = yield* Config.String("DATABASE_MODE").pipe(
			Effect.orElseSucceed(() => "remote"),
		);
		if (mode === "local") {
			yield* Effect.log("Using local SQLite database");
			return SqlLocal;
		}
		yield* Effect.log("Using remote Turso database");
		// Libsql client handles connection internally, no layer-level retry needed
		return SqlRemote;
	}),
);

const DrizzleLive = SqliteDrizzle.layer.pipe(Layer.provide(SqlLive));
const DrizzleTest = SqliteDrizzle.layer.pipe(Layer.provide(SqlTest));

export const DatabaseLive = Layer.mergeAll(SqlLive, DrizzleLive);
export const DatabaseTest = Layer.mergeAll(SqlTest, DrizzleTest);

export const Database = SqliteDrizzle.SqliteDrizzle;
