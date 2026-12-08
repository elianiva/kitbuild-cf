import { Effect, Layer, Logger } from "effect";

import { Auth } from "@/lib/auth";
import { RateLimiter } from "@/lib/rate-limiter";
import { DatabaseLive } from "@/server/db/client";

import { seedCohorts, seedCoreUsers, seedWhitelistEntries } from "./seeders/index.js";

// Essential data only: admin and teacher accounts, cohorts, the student whitelist.
// Run with DATABASE_MODE=local against a scratch SQLite file, then load the rows
// into D1 with scripts/seed/essential-sql.ts.
const program = Effect.gen(function* () {
	yield* seedCoreUsers();
	yield* seedCohorts();
	yield* seedWhitelistEntries();
	yield* Effect.log("Essential seed completed");
}).pipe(
	Effect.provide(
		Layer.mergeAll(
			Layer.provideMerge(Auth.layer, DatabaseLive),
			RateLimiter.layer,
			Logger.layer([Logger.consolePretty()]),
		),
	),
);

void Effect.runPromise(program);
