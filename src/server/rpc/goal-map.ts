import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Schema } from "effect";

import {
	deleteGoalMap,
	saveGoalMap,
	updateMaterial,
} from "@/features/goal-map/lib/goal-map-service.mutations";
import {
	getGoalMap,
	listGoalMaps,
	listGoalMapsByTopic,
} from "@/features/goal-map/lib/goal-map-service.queries";
import {
	DeleteGoalMapInput,
	GetGoalMapInput,
	ListGoalMapsByTopicInput,
	SaveGoalMapInput,
	UpdateMaterialInput,
} from "@/features/goal-map/lib/goal-map-service.shared";
import { authMiddleware } from "@/middlewares/auth";

import { AppRuntime } from "../app-runtime";
import {
	Rpc,
	TIMEOUT_DURATION,
	logRpcError,
	logAndReturnError,
	logAndReturnDefect,
} from "../rpc-helper";

export const getGoalMapRpc = createServerFn()
	.middleware([authMiddleware])
	.validator((raw) => Schema.decodeUnknownSync(GetGoalMapInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getGoalMap(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getGoalMap"),
				Effect.tapError(logRpcError("getGoalMap")),
				Effect.catch(logAndReturnError("getGoalMap")),
				Effect.catchDefect(logAndReturnDefect("getGoalMap")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const saveGoalMapRpc = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator((raw) => Schema.decodeUnknownSync(SaveGoalMapInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			saveGoalMap(context.user.id, data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("saveGoalMap"),
				Effect.tapError(logRpcError("saveGoalMap")),
				Effect.catchTags({
					GoalMapValidationError: (e: { errors: string[] }) =>
						Rpc.err(`Validation failed: ${e.errors.join(", ")}`),
					GoalMapAccessDeniedError: (e: { goalMapId: string }) =>
						Rpc.forbidden(`Access denied to goal map ${e.goalMapId}`),
				}),
				Effect.catch(logAndReturnError("saveGoalMap")),
				Effect.catchDefect(logAndReturnDefect("saveGoalMap")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const listGoalMapsRpc = createServerFn()
	.middleware([authMiddleware])
	.handler(({ context }) =>
		AppRuntime.runPromise(
			listGoalMaps(context.user.id).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("listGoalMaps"),
				Effect.tapError(logRpcError("listGoalMaps")),
				Effect.catch(logAndReturnError("listGoalMaps")),
				Effect.catchDefect(logAndReturnDefect("listGoalMaps")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const listGoalMapsByTopicRpc = createServerFn()
	.middleware([authMiddleware])
	.validator((raw) => Schema.decodeUnknownSync(ListGoalMapsByTopicInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			listGoalMapsByTopic(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("listGoalMapsByTopic"),
				Effect.tapError(logRpcError("listGoalMapsByTopic")),
				Effect.catch(logAndReturnError("listGoalMapsByTopic")),
				Effect.catchDefect(logAndReturnDefect("listGoalMapsByTopic")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const deleteGoalMapRpc = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator((raw) => Schema.decodeUnknownSync(DeleteGoalMapInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			deleteGoalMap(context.user.id, data).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("deleteGoalMap"),
				Effect.tapError(logRpcError("deleteGoalMap")),
				Effect.catchTags({
					GoalMapNotFoundError: () => Rpc.notFound("Goal map"),
					GoalMapAccessDeniedError: (e: { goalMapId: string }) =>
						Rpc.forbidden(`Access denied to goal map ${e.goalMapId}`),
				}),
				Effect.catch(logAndReturnError("deleteGoalMap")),
				Effect.catchDefect(logAndReturnDefect("deleteGoalMap")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const updateMaterialRpc = createServerFn({ method: "POST" })
	.middleware([authMiddleware])
	.validator((raw) => Schema.decodeUnknownSync(UpdateMaterialInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			updateMaterial(context.user.id, data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("updateMaterial"),
				Effect.tapError(logRpcError("updateMaterial")),
				Effect.catchTags({
					GoalMapNotFoundError: () => Rpc.notFound("Goal map"),
					GoalMapAccessDeniedError: (e: { goalMapId: string }) =>
						Rpc.forbidden(`Access denied to goal map ${e.goalMapId}`),
				}),
				Effect.catch(logAndReturnError("updateMaterial")),
				Effect.catchDefect(logAndReturnDefect("updateMaterial")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const GoalMapRpc = {
	goalMap: () => ["goal-map"],
	getGoalMap: (data: GetGoalMapInput) =>
		queryOptions({
			queryKey: [...GoalMapRpc.goalMap(), data.goalMapId],
			queryFn: () => getGoalMapRpc({ data }),
		}),
	listGoalMaps: () =>
		queryOptions({
			queryKey: [...GoalMapRpc.goalMap(), "list"],
			queryFn: () => listGoalMapsRpc(),
		}),
	listGoalMapsByTopic: (data: ListGoalMapsByTopicInput) =>
		queryOptions({
			queryKey: [...GoalMapRpc.goalMap(), "by-topic", data.topicId ?? "null"],
			queryFn: () => listGoalMapsByTopicRpc({ data }),
		}),
	saveGoalMap: () =>
		mutationOptions({
			mutationKey: [...GoalMapRpc.goalMap()],
			mutationFn: (data: SaveGoalMapInput) => saveGoalMapRpc({ data }),
		}),
	deleteGoalMap: () =>
		mutationOptions({
			mutationKey: [...GoalMapRpc.goalMap()],
			mutationFn: (data: DeleteGoalMapInput) => deleteGoalMapRpc({ data }),
		}),
	updateMaterial: () =>
		mutationOptions({
			mutationKey: [...GoalMapRpc.goalMap(), "material"],
			mutationFn: (data: UpdateMaterialInput) => updateMaterialRpc({ data }),
		}),
};
