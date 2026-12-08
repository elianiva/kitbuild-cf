import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { Effect, Schema } from "effect";

import {
	deleteWhitelistEntry,
	importWhitelistCsv,
	listUnregisteredWhitelist,
} from "@/features/whitelist/lib/whitelist-service.mutations";
import { getWhitelistEntryByStudentId } from "@/features/whitelist/lib/whitelist-service.queries";
import {
	WhitelistImportInput,
	WhitelistLookupInput,
} from "@/features/whitelist/lib/whitelist-service.shared";
import { authMiddleware, authMiddlewareOptional, requireRoleMiddleware } from "@/middlewares/auth";

import { AppRuntime } from "../app-runtime";
import {
	Rpc,
	TIMEOUT_DURATION,
	logRpcError,
	logAndReturnError,
	logAndReturnDefect,
} from "../rpc-helper";

export const getWhitelistEntryRpc = createServerFn()
	.middleware([authMiddleware])
	.validator((raw) => Schema.decodeUnknownSync(WhitelistLookupInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getWhitelistEntryByStudentId(data.studentId).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getWhitelistEntry"),
				Effect.tapError(logRpcError("getWhitelistEntry")),
				Effect.catchTags({
					WhitelistNotFoundError: () => Rpc.notFound("Whitelist entry"),
				}),
				Effect.catch(logAndReturnError("getWhitelistEntry")),
				Effect.catchDefect(logAndReturnDefect("getWhitelistEntry")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const listUnregisteredWhitelistRpc = createServerFn()
	.middleware([authMiddlewareOptional])
	.handler(() =>
		AppRuntime.runPromise(
			listUnregisteredWhitelist().pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("listUnregisteredWhitelist"),
				Effect.tapError(logRpcError("listUnregisteredWhitelist")),
				Effect.catch(logAndReturnError("listUnregisteredWhitelist")),
				Effect.catchDefect(logAndReturnDefect("listUnregisteredWhitelist")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const deleteWhitelistEntryRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("admin")])
	.validator((raw) => Schema.decodeUnknownSync(Schema.Struct({ id: Schema.String }))(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			deleteWhitelistEntry(data.id).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("deleteWhitelistEntry"),
				Effect.tapError(logRpcError("deleteWhitelistEntry")),
				Effect.catch(logAndReturnError("deleteWhitelistEntry")),
				Effect.catchDefect(logAndReturnDefect("deleteWhitelistEntry")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const importWhitelistCsvRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("admin")])
	.validator((raw) => Schema.decodeUnknownSync(WhitelistImportInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			importWhitelistCsv(data.csvText).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("importWhitelistCsv"),
				Effect.tapError(logRpcError("importWhitelistCsv")),
				Effect.catchTags({
					WhitelistImportFailedError: (e) => Rpc.err(e.message),
				}),
				Effect.catch(logAndReturnError("importWhitelistCsv")),
				Effect.catchDefect(logAndReturnDefect("importWhitelistCsv")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const WhitelistRpc = {
	whitelist: () => ["whitelist"],
	getWhitelistEntry: (studentId: string) =>
		queryOptions({
			queryKey: [...WhitelistRpc.whitelist(), studentId],
			queryFn: () => getWhitelistEntryRpc({ data: { studentId } }),
		}),
	listUnregistered: () =>
		queryOptions({
			queryKey: [...WhitelistRpc.whitelist(), "unregistered"],
			queryFn: () => listUnregisteredWhitelistRpc(),
		}),
	importCsv: () =>
		mutationOptions({
			mutationKey: [...WhitelistRpc.whitelist(), "importCsv"],
			mutationFn: (data: { csvText: string }) => importWhitelistCsvRpc({ data }),
		}),
	deleteEntry: () =>
		mutationOptions({
			mutationKey: [...WhitelistRpc.whitelist(), "delete"],
			mutationFn: (data: { id: string }) => deleteWhitelistEntryRpc({ data }),
		}),
};
