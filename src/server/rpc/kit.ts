import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Schema } from "effect";

import {
	GenerateKitInput,
	GetKitInput,
	GetKitStatusInput,
	generateKit,
	getKit,
	getKitStatus,
	listGoalMapsWithKits,
} from "@/features/kit/lib/kit-service";
import { requireRoleMiddleware } from "@/middlewares/auth";

import { AppRuntime } from "../app-runtime";
import {
	Rpc,
	TIMEOUT_DURATION,
	logRpcError,
	logAndReturnError,
	logAndReturnDefect,
} from "../rpc-helper";

export const listGoalMapsWithKitsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.handler(() =>
		AppRuntime.runPromise(
			listGoalMapsWithKits().pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("listGoalMapsWithKits"),
				Effect.tapError(logRpcError("listGoalMapsWithKits")),
				Effect.catch(logAndReturnError("listGoalMapsWithKits")),
				Effect.catchDefect(logAndReturnDefect("listGoalMapsWithKits")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getKitRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetKitInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getKit(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getKit"),
				Effect.tapError(logRpcError("getKit")),
				Effect.catch(logAndReturnError("getKit")),
				Effect.catchDefect(logAndReturnDefect("getKit")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getKitStatusRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetKitStatusInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getKitStatus(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getKitStatus"),
				Effect.tapError(logRpcError("getKitStatus")),
				Effect.catch(logAndReturnError("getKitStatus")),
				Effect.catchDefect(logAndReturnDefect("getKitStatus")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const generateKitRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GenerateKitInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			generateKit(data).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("generateKit"),
				Effect.tapError(logRpcError("generateKit")),
				Effect.catchTags({
					GoalMapNotFoundError: () => Rpc.notFound("Goal map"),
				}),
				Effect.catch(logAndReturnError("generateKit")),
				Effect.catchDefect(logAndReturnDefect("generateKit")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const KitRpc = {
	studentKits: () => ["student-kits"],
	listGoalMapsWithKits: () =>
		queryOptions({
			queryKey: [...KitRpc.studentKits()],
			queryFn: () => listGoalMapsWithKitsRpc(),
		}),
	getKit: () =>
		queryOptions({
			queryKey: [...KitRpc.studentKits(), "current"],
			queryFn: () => getKitRpc(),
		}),
	getKitStatus: (goalMapId: string) =>
		queryOptions({
			queryKey: [...KitRpc.studentKits(), goalMapId, "status"],
			queryFn: () => getKitStatusRpc({ data: { goalMapId } }),
		}),
	generateKit: () =>
		mutationOptions({
			mutationKey: [...KitRpc.studentKits()],
			mutationFn: (data: GenerateKitInput) => generateKitRpc({ data }),
		}),
};
