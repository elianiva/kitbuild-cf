/**
 * Makes Drizzle queries yieldable (`yield* db.select()...`) in Effect v4.
 *
 * `@effect/sql-drizzle` has no v4 release, so the query builders are patched
 * here. Every driver (D1, libsql) runs the statement through `execute()`.
 */
import { QueryPromise } from "drizzle-orm/query-promise";
import { SQLiteSelectBase, type BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { Context, Effect, Effectable } from "effect";
import { SqlError } from "effect/sql";

export class Database extends Context.Service<
	Database,
	// oxlint-disable-next-line typescript/no-explicit-any -- any driver's run result
	BaseSQLiteDatabase<"async", any>
>()("kitbuild/Database") {}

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
				return Effect.tryPromise({
					try: () => this.execute(),
					catch: (cause) =>
						new SqlError.SqlError({
							reason: new SqlError.UnknownError({
								cause,
								message: "Failed to execute QueryPromise",
							}),
						}),
				});
			},
		},
	});
};

declare module "drizzle-orm" {
	export interface QueryPromise<T> extends Effect.Effect<T, SqlError.SqlError> {}
}

patch(QueryPromise.prototype);
patch(SQLiteSelectBase.prototype);
