import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { Context, Effect, Layer, Schema } from "effect";

import { ServerConfig } from "@/config";
import { ac, roles } from "@/lib/auth-permissions";
import { optionalDefault, optionalNullable } from "@/lib/validation-schemas";
import { Database } from "@/server/db/client";
import * as appSchema from "@/server/db/schema/app-schema";
import * as authSchema from "@/server/db/schema/auth-schema";

const make = Effect.gen(function* () {
	const config = yield* ServerConfig;
	const db = yield* Database;

	return betterAuth({
		baseURL: config.siteUrl,
		trustedOrigins: [config.siteUrl, "http://localhost:5173", "http://localhost:5174"],
		database: drizzleAdapter(db, {
			provider: "sqlite",
			schema: {
				...authSchema,
				...appSchema,
			},
		}),
		plugins: [
			admin({
				defaultRole: "student",
				ac,
				roles,
			}),
			tanstackStartCookies(), // needs to be last
		],
		emailAndPassword: {
			enabled: true,
			requireEmailVerification: false,
		},
		user: {
			additionalFields: {
				age: {
					type: "number",
					required: false,
				},
				jlptLevel: {
					type: "string",
					required: false,
				},
				japaneseLearningDuration: {
					type: "number",
					required: false,
				},
				previousJapaneseScore: {
					type: "number",
					required: false,
				},
				mediaConsumption: {
					type: "number",
					required: false,
				},
				motivation: {
					type: "string",
					required: false,
				},
				studentId: {
					type: "string",
					required: false,
				},
				studyGroup: {
					type: "string",
					required: false,
				},
				consentGiven: {
					type: "boolean",
					required: false,
				},
			},
		},
		logger: { disabled: false },
	});
});

export class Auth extends Context.Service<Auth, Effect.Success<typeof make>>()("Auth") {
	static readonly layer = Layer.effect(Auth, make);
}

export const Role = Schema.Literals(["teacher", "admin", "student"]).annotate({
	message: "Invalid role: expected teacher, admin or student",
});

export const AuthUser = Schema.Struct({
	id: Schema.String,
	role: optionalDefault(Role, () => "student" as const),
	email: optionalNullable(Schema.String),
	name: optionalNullable(Schema.String),
	studentId: optionalNullable(Schema.String),
	image: optionalNullable(Schema.String),
	age: optionalNullable(Schema.Number),
	jlptLevel: optionalNullable(Schema.Literals(["N5", "N4", "N3", "N2", "N1", "None"])),
	japaneseLearningDuration: optionalNullable(Schema.Number),
	previousJapaneseScore: optionalNullable(Schema.Number),
	mediaConsumption: optionalNullable(Schema.Number),
	motivation: optionalNullable(Schema.String),
	studyGroup: optionalNullable(Schema.Literals(["experiment", "control"])),
	consentGiven: optionalNullable(Schema.Boolean),
});

const TRANSIENT_AUTH_PATTERNS = [
	"session expired",
	"token expired",
	"invalid token signature",
	"session not found",
] as const;

function isTransientAuthError(message: string): boolean {
	const lower = message.toLowerCase();
	return TRANSIENT_AUTH_PATTERNS.some((p) => lower.includes(p));
}

export const getServerUser = Effect.fn("getServerUser")(function* (headers: Headers) {
	const auth = yield* Auth;
	const session = yield* Effect.tryPromise(() => auth.api.getSession({ headers })).pipe(
		Effect.catchTag("UnknownError", (e) => {
			const message = e instanceof Error ? e.message : String(e);

			if (!isTransientAuthError(message)) {
				return Effect.logError("Unexpected auth error", {
					message,
					error: e,
				}).pipe(Effect.andThen(Effect.fail(e)));
			}

			return Effect.logWarning("Session verification failed, treating as unauthenticated", {
				message,
			}).pipe(Effect.andThen(Effect.succeed(null)));
		}),
	);
	if (!session) return null;

	const user = yield* Schema.decodeUnknownEffect(AuthUser)(session.user);
	return user;
});
