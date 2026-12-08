import { Data, Schema } from "effect";

import { NonEmpty, optionalDefault, optionalNullable } from "@/lib/validation-schemas";

export const CreateAssignmentInput = Schema.Struct({
	title: NonEmpty("Title"),
	description: optionalNullable(NonEmpty("Description")),
	goalMapId: NonEmpty("Goal map ID"),
	layout: optionalDefault(Schema.Literals(["preset", "random"]), () => "random" as const),
	startDate: optionalNullable(Schema.Number),
	endDate: optionalNullable(Schema.Number),
	cohortIds: Schema.Array(NonEmpty("Cohort ID")),
	userIds: Schema.Array(NonEmpty("User ID")),
	preTestFormId: Schema.String,
	postTestFormId: optionalNullable(Schema.String),
	delayedPostTestFormId: optionalNullable(Schema.String),
	delayedPostTestDelayDays: optionalNullable(Schema.Number),
});

export type CreateAssignmentInput = typeof CreateAssignmentInput.Type;

export const DeleteAssignmentInput = Schema.Struct({
	id: NonEmpty("Assignment ID"),
});

export type DeleteAssignmentInput = typeof DeleteAssignmentInput.Type;

export class AssignmentNotFoundError extends Data.TaggedError("AssignmentNotFoundError")<{
	readonly assignmentId: string;
}> {}

export class KitNotFoundError extends Data.TaggedError("KitNotFoundError")<{
	readonly goalMapId: string;
}> {}
