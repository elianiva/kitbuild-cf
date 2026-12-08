import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { Duration, Effect, Schema } from "effect";

import {
	cloneForm,
	createForm,
	createQuestion,
	deleteForm,
	deleteQuestion,
	publishForm,
	reorderQuestions,
	submitFormResponse,
	unpublishForm,
	updateForm,
	updateQuestion,
} from "@/features/form/lib/form-service.mutations";
import {
	getFormById,
	getFormResponses,
	getStudentForms,
	getStudentFormById,
	listForms,
} from "@/features/form/lib/form-service.queries";
import {
	CloneFormInput,
	CreateFormInput,
	CreateQuestionInput,
	GetFormByIdInput,
	GetQuestionByIdInput,
	UpdateFormInput,
	GetFormResponsesInput,
	ReorderQuestionsInput,
	UpdateQuestionInput,
} from "@/features/form/lib/form-service.shared";
import { RateLimiter } from "@/lib/rate-limiter";
import { optionalNullable } from "@/lib/validation-schemas";
import { requireRoleMiddleware } from "@/middlewares/auth";

import { AppRuntime } from "../app-runtime";
import {
	Rpc,
	TIMEOUT_DURATION,
	logRpcError,
	logAndReturnError,
	logAndReturnDefect,
} from "../rpc-helper";

export const createFormRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(CreateFormInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			createForm(context.user.id, data).pipe(
				Effect.map((result) => Rpc.ok(result)),
				Effect.withSpan("createForm"),
				Effect.tapError(logRpcError("createForm")),
				Effect.catchTags({
					InvalidReadingMaterialSectionsError: () =>
						Rpc.err("Invalid reading material range configuration"),
				}),
				Effect.catch(logAndReturnError("createForm")),
				Effect.catchDefect(logAndReturnDefect("createForm")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getFormByIdRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetFormByIdInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getFormById(data.formId).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getFormById"),
				Effect.tapError(logRpcError("getFormById")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
				}),
				Effect.catch(logAndReturnError("getFormById")),
				Effect.catchDefect(logAndReturnDefect("getFormById")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const listFormsRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.handler(() =>
		AppRuntime.runPromise(
			listForms().pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("listForms"),
				Effect.tapError(logRpcError("listForms")),
				Effect.catch(logAndReturnError("listForms")),
				Effect.catchDefect(logAndReturnDefect("listForms")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getStudentFormsRpc = createServerFn()
	.middleware([requireRoleMiddleware("student", "teacher", "admin")])
	.handler(({ context }) =>
		AppRuntime.runPromise(
			getStudentForms(context.user.id).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getStudentForms"),
				Effect.tapError(logRpcError("getStudentForms")),
				Effect.catch(logAndReturnError("getStudentForms")),
				Effect.catchDefect(logAndReturnDefect("getStudentForms")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const GetStudentFormByIdInput = Schema.Struct({
	formId: Schema.String,
});

export type GetStudentFormByIdInput = typeof GetStudentFormByIdInput.Type;

export const getStudentFormByIdRpc = createServerFn()
	.middleware([requireRoleMiddleware("student", "teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetStudentFormByIdInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			getStudentFormById(data.formId, context.user.id).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getStudentFormById"),
				Effect.tapError(logRpcError("getStudentFormById")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
					FormNotAccessibleError: () =>
						Rpc.err(
							"Form is not accessible. Complete prerequisites or wait for it to be published.",
						),
				}),
				Effect.catch(logAndReturnError("getStudentFormById")),
				Effect.catchDefect(logAndReturnDefect("getStudentFormById")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const deleteFormRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetFormByIdInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			deleteForm(data.formId).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("deleteForm"),
				Effect.tapError(logRpcError("deleteForm")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
				}),
				Effect.catch(logAndReturnError("deleteForm")),
				Effect.catchDefect(logAndReturnDefect("deleteForm")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const publishFormRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetFormByIdInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			publishForm(data.formId).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("publishForm"),
				Effect.tapError(logRpcError("publishForm")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
				}),
				Effect.catch(logAndReturnError("publishForm")),
				Effect.catchDefect(logAndReturnDefect("publishForm")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const unpublishFormRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetFormByIdInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			unpublishForm(data.formId).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("unpublishForm"),
				Effect.tapError(logRpcError("unpublishForm")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
				}),
				Effect.catch(logAndReturnError("unpublishForm")),
				Effect.catchDefect(logAndReturnDefect("unpublishForm")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const updateFormRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(UpdateFormInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			updateForm(data.formId, {
				title: data.title,
				description: data.description,
				type: data.type,
				status: data.status,
				readingMaterialSections: data.readingMaterialSections,
			}).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("updateForm"),
				Effect.tapError(logRpcError("updateForm")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
					FormHasResponsesError: () => Rpc.err("Cannot update form: form has responses"),
					InvalidReadingMaterialSectionsError: () =>
						Rpc.err("Invalid reading material range configuration"),
				}),
				Effect.catch(logAndReturnError("updateForm")),
				Effect.catchDefect(logAndReturnDefect("updateForm")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const cloneFormRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(CloneFormInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			cloneForm(data.formId, context.user.id).pipe(
				Effect.map((result) => Rpc.ok(result)),
				Effect.withSpan("cloneForm"),
				Effect.tapError(logRpcError("cloneForm")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
				}),
				Effect.catch(logAndReturnError("cloneForm")),
				Effect.catchDefect(logAndReturnDefect("cloneForm")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const getFormResponsesRpc = createServerFn()
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetFormResponsesInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			getFormResponses(data).pipe(
				Effect.map(Rpc.ok),
				Effect.withSpan("getFormResponses"),
				Effect.tapError(logRpcError("getFormResponses")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
				}),
				Effect.catch(logAndReturnError("getFormResponses")),
				Effect.catchDefect(logAndReturnDefect("getFormResponses")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const SubmitFormResponseInput = Schema.Struct({
	formId: Schema.String,
	answers: Schema.Record(Schema.String, Schema.String),
	timeSpentSeconds: optionalNullable(Schema.Int),
});

export type SubmitFormResponseInput = typeof SubmitFormResponseInput.Type;

export const submitFormResponseRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("student", "teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(SubmitFormResponseInput)(raw))
	.handler(({ data, context }) =>
		AppRuntime.runPromise(
			Effect.gen(function* () {
				const rateLimiter = yield* RateLimiter;
				const allowed = yield* rateLimiter.check(
					`form-submit:${context.user.id}`,
					30,
					Duration.minutes(1),
				);
				if (!allowed) {
					return yield* Rpc.err(
						"Too many submissions. Please try again later.",
						"RATE_LIMITED",
					);
				}
				yield* submitFormResponse({
					...data,
					userId: context.user.id,
				});
				return Rpc.ok(true);
			}).pipe(
				Effect.withSpan("submitFormResponse"),
				Effect.tapError(logRpcError("submitFormResponse")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
					FormNotPublishedError: () => Rpc.err("Form is not published"),
					FormNotAccessibleError: () =>
						Rpc.forbidden("Form is locked or you are not eligible"),
					FormAlreadySubmittedError: () =>
						Rpc.err("You have already submitted this form"),
				}),
				Effect.catch(logAndReturnError("submitFormResponse")),
				Effect.catchDefect(logAndReturnDefect("submitFormResponse")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const reorderQuestionsRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(ReorderQuestionsInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			reorderQuestions(data).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("reorderQuestions"),
				Effect.tapError(logRpcError("reorderQuestions")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
					FormHasResponsesError: () =>
						Rpc.err("Cannot reorder questions: form has responses"),
					InvalidQuestionOrderError: () =>
						Rpc.err("Invalid question order: question count mismatch or invalid IDs"),
				}),
				Effect.catch(logAndReturnError("reorderQuestions")),
				Effect.catchDefect(logAndReturnDefect("reorderQuestions")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const createQuestionRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(CreateQuestionInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			createQuestion(data).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("createQuestion"),
				Effect.tapError(logRpcError("createQuestion")),
				Effect.catchTags({
					FormNotFoundError: () => Rpc.notFound("Form"),
					FormHasResponsesError: () =>
						Rpc.err("Cannot add questions: form has responses"),
				}),
				Effect.catch(logAndReturnError("createQuestion")),
				Effect.catchDefect(logAndReturnDefect("createQuestion")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const updateQuestionRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(UpdateQuestionInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			updateQuestion(data).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("updateQuestion"),
				Effect.tapError(logRpcError("updateQuestion")),
				Effect.catchTags({
					QuestionNotFoundError: () => Rpc.notFound("Question"),
					FormHasResponsesError: () =>
						Rpc.err("Cannot edit question: form has responses"),
				}),
				Effect.catch(logAndReturnError("updateQuestion")),
				Effect.catchDefect(logAndReturnDefect("updateQuestion")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const deleteQuestionRpc = createServerFn({ method: "POST" })
	.middleware([requireRoleMiddleware("teacher", "admin")])
	.validator((raw) => Schema.decodeUnknownSync(GetQuestionByIdInput)(raw))
	.handler(({ data }) =>
		AppRuntime.runPromise(
			deleteQuestion(data.id).pipe(
				Effect.map(() => Rpc.ok(true)),
				Effect.withSpan("deleteQuestion"),
				Effect.tapError(logRpcError("deleteQuestion")),
				Effect.catchTags({
					QuestionNotFoundError: () => Rpc.notFound("Question"),
					FormHasResponsesError: () =>
						Rpc.err("Cannot delete question: form has responses"),
				}),
				Effect.catch(logAndReturnError("deleteQuestion")),
				Effect.catchDefect(logAndReturnDefect("deleteQuestion")),
				Effect.timeout(TIMEOUT_DURATION),
				Effect.catchTag("TimeoutError", () => Rpc.err("Request timed out", "TIMEOUT")),
			),
		),
	);

export const FormRpc = {
	forms: () => ["forms"],
	createForm: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "create"],
			mutationFn: (data: CreateFormInput) => createFormRpc({ data }),
		}),
	getFormById: (formId: string) =>
		queryOptions({
			queryKey: [...FormRpc.forms(), "byId", formId],
			queryFn: () => getFormByIdRpc({ data: { formId } }),
		}),
	listForms: () =>
		queryOptions({
			queryKey: [...FormRpc.forms(), "list"],
			queryFn: () => listFormsRpc(),
		}),
	getStudentForms: () =>
		queryOptions({
			queryKey: [...FormRpc.forms(), "student"],
			queryFn: () => getStudentFormsRpc(),
		}),
	getStudentFormById: (formId: string) =>
		queryOptions({
			queryKey: [...FormRpc.forms(), "studentById", formId],
			queryFn: () => getStudentFormByIdRpc({ data: { formId } }),
		}),
	deleteForm: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "delete"],
			mutationFn: (data: GetFormByIdInput) => deleteFormRpc({ data }),
		}),
	publishForm: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "publish"],
			mutationFn: (data: GetFormByIdInput) => publishFormRpc({ data }),
		}),
	unpublishForm: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "unpublish"],
			mutationFn: (data: GetFormByIdInput) => unpublishFormRpc({ data }),
		}),
	updateForm: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "update"],
			mutationFn: (data: UpdateFormInput) => updateFormRpc({ data }),
		}),
	cloneForm: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "clone"],
			mutationFn: (data: CloneFormInput) => cloneFormRpc({ data }),
		}),
	getFormResponses: (input: GetFormResponsesInput) =>
		queryOptions({
			queryKey: [...FormRpc.forms(), "responses", input.formId, input.page ?? 1],
			queryFn: () => getFormResponsesRpc({ data: input }),
		}),
	submitFormResponse: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "submit"],
			mutationFn: (data: Omit<SubmitFormResponseInput, "userId">) =>
				submitFormResponseRpc({ data }),
		}),
	reorderQuestions: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "reorder"],
			mutationFn: (data: ReorderQuestionsInput) => reorderQuestionsRpc({ data }),
		}),
	createQuestion: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "createQuestion"],
			mutationFn: (data: CreateQuestionInput) => createQuestionRpc({ data }),
		}),
	updateQuestion: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "updateQuestion"],
			mutationFn: (data: UpdateQuestionInput) => updateQuestionRpc({ data }),
		}),
	deleteQuestion: () =>
		mutationOptions({
			mutationKey: [...FormRpc.forms(), "deleteQuestion"],
			mutationFn: (data: GetQuestionByIdInput) => deleteQuestionRpc({ data }),
		}),
};
