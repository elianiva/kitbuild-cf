/**
 * Effect v4 port of `@effect/sql-drizzle/Sqlite` (no v4 release exists).
 *
 * Makes Drizzle queries yieldable (`yield* db.select()...`) and routes every
 * statement through the Effect `SqlClient`.
 */
import type { DrizzleConfig } from "drizzle-orm";
import { QueryPromise } from "drizzle-orm/query-promise";
import { SQLiteSelectBase } from "drizzle-orm/sqlite-core";
import type { SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import { Context, Effect, Effectable, Layer, Result } from "effect";
import { SqlClient, SqlError } from "effect/sql";

type Method = "all" | "execute" | "get" | "values" | "run";

// Services of the fiber that is currently executing a query. Drizzle calls the
// remote callback synchronously from `execute()`, so a module-level slot lets
// the callback run the statement with the caller's services.
let currentServices: Context.Context<never> | undefined;

const PatchProto = Effectable.Prototype<any>({
	label: "DrizzleQuery",
	evaluate() {
		return this.asEffect();
	},
});

const patch = (prototype: object) => {
	if (Effect.TypeId in prototype) return;
	Object.defineProperties(prototype, {
		...Object.getOwnPropertyDescriptors(PatchProto),
		asEffect: {
			configurable: true,
			writable: true,
			value(this: QueryPromise<unknown>) {
				return Effect.contextWith((services: Context.Context<never>) =>
					Effect.tryPromise({
						try: () => {
							const previous = currentServices;
							currentServices = services;
							try {
								return this.execute();
							} finally {
								currentServices = previous;
							}
						},
						catch: (cause) =>
							new SqlError.SqlError({
								reason: new SqlError.UnknownError({
									cause,
									message: "Failed to execute QueryPromise",
								}),
							}),
					}),
				);
			},
		},
	});
};

const makeRemoteCallback = Effect.gen(function* () {
	const client = yield* SqlClient.SqlClient;
	const constructionServices = yield* Effect.context<never>();
	return (sql: string, params: Array<unknown>, method: Method) => {
		const runPromise = Effect.runPromiseWith(currentServices ?? constructionServices);
		const statement = client.unsafe(sql, params);
		const settle = <A>(effect: Effect.Effect<A, SqlError.SqlError>) =>
			runPromise(Effect.result(effect)).then((res) => {
				if (Result.isFailure(res)) throw res.failure.cause;
				return res.success;
			});
		if (method === "execute") {
			return settle(Effect.map(statement.raw, (header) => ({ rows: [header] as unknown[] })));
		}
		let effect: Effect.Effect<unknown, SqlError.SqlError> =
			method === "all" || method === "values" ? statement.values : statement.withoutTransform;
		if (method === "get") {
			effect = Effect.map(effect, (rows) => (rows as ReadonlyArray<unknown>)[0] ?? []);
		}
		return settle(Effect.map(effect, (rows) => ({ rows: rows as unknown[] })));
	};
});

export const make = <TSchema extends Record<string, unknown> = Record<string, never>>(
	config?: Omit<DrizzleConfig<TSchema>, "logger">,
): Effect.Effect<SqliteRemoteDatabase<TSchema>, never, SqlClient.SqlClient> =>
	Effect.gen(function* () {
		return drizzle(yield* makeRemoteCallback, config);
	});

export class SqliteDrizzle extends Context.Service<SqliteDrizzle, SqliteRemoteDatabase>()(
	"kitbuild/SqliteDrizzle",
) {}

export const layer: Layer.Layer<SqliteDrizzle, never, SqlClient.SqlClient> = Layer.effect(
	SqliteDrizzle,
	make(),
);

declare module "drizzle-orm" {
	export interface QueryPromise<T> extends Effect.Effect<T, SqlError.SqlError> {}
}

patch(QueryPromise.prototype);
patch(SQLiteSelectBase.prototype);
