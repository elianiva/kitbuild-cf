import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Schema } from "effect";

import {
	createAssignment,
	deleteAssignment,
} from "@/features/assignment/lib/assignment-service.mutations";
import {
	listTeacherAssignments,
	getAvailableCohorts,
	getAvailableUsers,
	getTeacherGoalMaps,
	getAssignmentByPreTestFormId,
	getAssignmentById,
} from "@/features/assignment/lib/assignment-service.queries";
import {
	CreateAssignmentInput,
	DeleteAssignmentInput,
} from "@/features/assignment/lib/assignment-service.shared";
import { requireRoleMiddleware } from "@/middlewares/auth";

import { AppRuntime } from "../app-runtime";
import {
	Rpc,
	TIMEOUT_DURATION,
	logRpcError,
	logAndReturnError,
	logAndReturnDefect,
} from "../rpc-helper";

export const createAssignmentRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(CreateAssignmentInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			createAssignment(context.user.id, data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("createAssignment"),
				Effect.tapError(logRpcError("createAssignment")),
				Effect.catchTags({
					GoalMapNotFoundError: () => Rpc.notFound("Goal map"),
				}),
				Effect.catch(logAndReturnError("createAssignment")),
				Effect.catchDefect(logAndReturnDefect("createAssignment")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const listTeacherAssignmentsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.handler(() =>
		AppRuntime.runPromise(
			listTeacherAssignments().pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("listTeacherAssignments"),
				Effect.tapError(logRpcError("listTeacherAssignments")),
				Effect.catch(logAndReturnError("listTeacherAssignments")),
				Effect.catchDefect(logAndReturnDefect("listTeacherAssignments")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const deleteAssignmentRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(DeleteAssignmentInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			deleteAssignment(context.user.id, data).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("deleteAssignment"),
				Effect.tapError(logRpcError("deleteAssignment")),
				Effect.catchTags({
					AssignmentNotFoundError: () => Rpc.notFound("Assignment"),
				}),
				Effect.catch(logAndReturnError("deleteAssignment")),
				Effect.catchDefect(logAndReturnDefect("deleteAssignment")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getAvailableCohortsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.handler(() =>
		AppRuntime.runPromise(
			getAvailableCohorts().pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getAvailableCohorts"),
				Effect.tapError(logRpcError("getAvailableCohorts")),
				Effect.catch(logAndReturnError("getAvailableCohorts")),
				Effect.catchDefect(logAndReturnDefect("getAvailableCohorts")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getAvailableUsersRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.handler(() =>
		AppRuntime.runPromise(
			getAvailableUsers().pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getAvailableUsers"),
				Effect.tapError(logRpcError("getAvailableUsers")),
				Effect.catch(logAndReturnError("getAvailableUsers")),
				Effect.catchDefect(logAndReturnDefect("getAvailableUsers")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getTeacherGoalMapsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.handler(() =>
		AppRuntime.runPromise(
			getTeacherGoalMaps().pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getTeacherGoalMaps"),
				Effect.tapError(logRpcError("getTeacherGoalMaps")),
				Effect.catch(logAndReturnError("getTeacherGoalMaps")),
				Effect.catchDefect(logAndReturnDefect("getTeacherGoalMaps")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getAssignmentByPreTestFormIdRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(Schema.Struct({ formId: Schema.String }))(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getAssignmentByPreTestFormId(data.formId).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getAssignmentByPreTestFormId"),
				Effect.tapError(logRpcError("getAssignmentByPreTestFormId")),
				Effect.catch(logAndReturnError("getAssignmentByPreTestFormId")),
				Effect.catchDefect(logAndReturnDefect("getAssignmentByPreTestFormId")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getAssignmentByIdRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) =>
		Schema.decodeUnknownSync(Schema.Struct({ assignmentId: Schema.String }))(raw),
	)
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getAssignmentById(data.assignmentId).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getAssignmentById"),
				Effect.tapError(logRpcError("getAssignmentById")),
				Effect.catchTags({
					AssignmentNotFoundError: () => Rpc.notFound("Assignment"),
				}),
				Effect.catch(logAndReturnError("getAssignmentById")),
				Effect.catchDefect(logAndReturnDefect("getAssignmentById")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const AssignmentRpc = {
	assignments: () => ["assignments"],
	createAssignment: () =>
		mutationOptions({
			mutationKey: [...AssignmentRpc.assignments(), "create"],
			mutationFn: (data: CreateAssignmentInput) => createAssignmentRpc({ data }),
		}),
	listTeacherAssignments: () =>
		queryOptions({
			queryKey: [...AssignmentRpc.assignments(), "list"],
			queryFn: () => listTeacherAssignmentsRpc(),
		}),
	deleteAssignment: () =>
		mutationOptions({
			mutationKey: [...AssignmentRpc.assignments(), "delete"],
			mutationFn: (data: DeleteAssignmentInput) => deleteAssignmentRpc({ data }),
		}),
	getAvailableCohorts: () =>
		queryOptions({
			queryKey: [...AssignmentRpc.assignments(), "cohorts"],
			queryFn: () => getAvailableCohortsRpc(),
		}),
	getAvailableUsers: () =>
		queryOptions({
			queryKey: [...AssignmentRpc.assignments(), "users"],
			queryFn: () => getAvailableUsersRpc(),
		}),
	getTeacherGoalMaps: () =>
		queryOptions({
			queryKey: [...AssignmentRpc.assignments(), "goalmaps"],
			queryFn: () => getTeacherGoalMapsRpc(),
		}),
	getAssignmentByPreTestFormId: (formId: string) =>
		queryOptions({
			queryKey: [...AssignmentRpc.assignments(), "byPreTestForm", formId],
			queryFn: () => getAssignmentByPreTestFormIdRpc({ data: { formId } }),
		}),
	getAssignmentById: (assignmentId: string) =>
		queryOptions({
			queryKey: [...AssignmentRpc.assignments(), "byId", assignmentId],
			queryFn: () => getAssignmentByIdRpc({ data: { assignmentId } }),
		}),
};
