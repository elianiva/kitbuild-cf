import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Schema } from "effect";

import { exportAnalyticsData } from "@/features/analyzer/lib/analytics-service.mutations";
import {
	getAnalyticsForAssignment,
	getLearnerMapForAnalytics,
	getLearnerSummaryText,
	getMultipleLearnerMaps,
	getTeacherAssignments,
} from "@/features/analyzer/lib/analytics-service.queries";
import {
	ExportAnalyticsDataInput,
	GetAnalyticsForAssignmentInput,
	GetLearnerMapForAnalyticsInput,
	GetLearnerSummaryTextInput,
	GetMultipleLearnerMapsInput,
} from "@/features/analyzer/lib/analytics-service.shared";
import { requireRoleMiddleware } from "@/middlewares/auth";

import { AppRuntime } from "../app-runtime";
import {
	Rpc,
	TIMEOUT_DURATION,
	logRpcError,
	logAndReturnError,
	logAndReturnDefect,
} from "../rpc-helper";

export const getTeacherAssignmentsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.handler(({ context }) =>
		AppRuntime.runPromise(
			getTeacherAssignments(context.user.id).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getTeacherAssignments"),
				Effect.tapError(logRpcError("getTeacherAssignments")),
				Effect.catch(logAndReturnError("getTeacherAssignments")),
				Effect.catchDefect(logAndReturnDefect("getTeacherAssignments")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getAnalyticsForAssignmentRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetAnalyticsForAssignmentInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			getAnalyticsForAssignment(context.user.id, data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getAnalyticsForAssignment"),
				Effect.tapError(logRpcError("getAnalyticsForAssignment")),
				Effect.catchTags({
					AssignmentNotFoundError: () => Rpc.notFound("Assignment"),
					GoalMapNotFoundError: () => Rpc.notFound("Goal map"),
				}),
				Effect.catch(logAndReturnError("getAnalyticsForAssignment")),
				Effect.catchDefect(logAndReturnDefect("getAnalyticsForAssignment")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getLearnerMapForAnalyticsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetLearnerMapForAnalyticsInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getLearnerMapForAnalytics(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getLearnerMapForAnalytics"),
				Effect.tapError(logRpcError("getLearnerMapForAnalytics")),
				Effect.catchTags({
					LearnerMapNotFoundError: () => Rpc.notFound("Learner map"),
					GoalMapNotFoundError: () => Rpc.notFound("Goal map"),
				}),
				Effect.catch(logAndReturnError("getLearnerMapForAnalytics")),
				Effect.catchDefect(logAndReturnDefect("getLearnerMapForAnalytics")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getMultipleLearnerMapsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetMultipleLearnerMapsInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getMultipleLearnerMaps(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getMultipleLearnerMaps"),
				Effect.tapError(logRpcError("getMultipleLearnerMaps")),
				Effect.catch(logAndReturnError("getMultipleLearnerMaps")),
				Effect.catchDefect(logAndReturnDefect("getMultipleLearnerMaps")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getLearnerSummaryTextRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetLearnerSummaryTextInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getLearnerSummaryText(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getLearnerSummaryText"),
				Effect.tapError(logRpcError("getLearnerSummaryText")),
				Effect.catchTags({
					LearnerMapNotFoundError: () => Rpc.notFound("Learner map"),
				}),
				Effect.catch(logAndReturnError("getLearnerSummaryText")),
				Effect.catchDefect(logAndReturnDefect("getLearnerSummaryText")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const exportAnalyticsDataRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(ExportAnalyticsDataInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			exportAnalyticsData(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("exportAnalyticsData"),
				Effect.tapError(logRpcError("exportAnalyticsData")),
				Effect.catch(logAndReturnError("exportAnalyticsData")),
				Effect.catchDefect(logAndReturnDefect("exportAnalyticsData")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const AnalyticsRpc = {
	analytics: () => ["analytics"],
	getTeacherAssignments: () =>
		queryOptions({
			queryKey: [...AnalyticsRpc.analytics(), "assignments"],
			queryFn: () => getTeacherAssignmentsRpc(),
		}),
	getAnalyticsForAssignment: (assignmentId: string) =>
		queryOptions({
			queryKey: [...AnalyticsRpc.analytics(), assignmentId],
			queryFn: () => getAnalyticsForAssignmentRpc({ data: { assignmentId } }),
		}),
	getLearnerMapForAnalytics: (learnerMapId: string) =>
		queryOptions({
			queryKey: [...AnalyticsRpc.analytics(), "learner-map", learnerMapId],
			queryFn: () => getLearnerMapForAnalyticsRpc({ data: { learnerMapId } }),
		}),
	getMultipleLearnerMaps: (learnerMapIds: string[]) => {
		const normalizedLearnerMapIds = Array.from(new Set(learnerMapIds)).sort();
		return queryOptions({
			queryKey: [...AnalyticsRpc.analytics(), "learner-maps", ...normalizedLearnerMapIds],
			queryFn: () =>
				getMultipleLearnerMapsRpc({ data: { learnerMapIds: normalizedLearnerMapIds } }),
		});
	},
	getLearnerSummaryText: (learnerMapId: string) =>
		queryOptions({
			queryKey: [...AnalyticsRpc.analytics(), "learner-summary", learnerMapId],
			queryFn: () => getLearnerSummaryTextRpc({ data: { learnerMapId } }),
		}),
	exportAnalyticsData: () =>
		mutationOptions({
			mutationKey: [...AnalyticsRpc.analytics(), "export"],
			mutationFn: (data: ExportAnalyticsDataInput) => exportAnalyticsDataRpc({ data }),
		}),
};
