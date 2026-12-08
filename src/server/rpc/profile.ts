import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Schema } from "effect";

import { updateProfile } from "@/features/profile/lib/profile-service";
import { UpdateProfileInput } from "@/features/profile/lib/profile-service.shared";
import { authMiddleware, authMiddlewareOptional } from "@/middlewares/auth";

import { AppRuntime } from "../app-runtime";
import {
	Rpc,
	TIMEOUT_DURATION,
	logRpcError,
	logAndReturnError,
	logAndReturnDefect,
} from "../rpc-helper";

export const getMe = createServerFn()
	.middleware([authMiddlewareOptional])
	.handler(({ context }) =>
		AppRuntime.runPromise(
			Effect.fromNullishOr(context.user).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getMe"),
				Effect.catch(() => Rpc.notFound("User")),
			),
		),
	);

export const updateProfileRpc = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator((raw) => Schema.decodeUnknownSync(UpdateProfileInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			updateProfile(context.user.id, data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("updateProfile"),
				Effect.tapError(logRpcError("updateProfile")),
				Effect.catchTags({
					UserNotFoundError: () => Rpc.notFound("User"),
				}),
				Effect.catch(logAndReturnError("updateProfile")),
				Effect.catchDefect(logAndReturnDefect("updateProfile")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const ProfileRpc = {
	me: () => ["me"],
	getMe: () =>
		queryOptions({
			queryKey: ProfileRpc.me(),
			queryFn: () => getMe(),
		}),
	updateProfile: () =>
		mutationOptions({
			mutationKey: ProfileRpc.me(),
			mutationFn: (data: UpdateProfileInput) => updateProfileRpc({ data }),
		}),
};
