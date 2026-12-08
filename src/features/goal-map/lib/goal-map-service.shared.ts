import { Data, Schema } from "effect";

import { GoalMapNotFoundError } from "@/lib/errors";
import { NonEmpty, optionalDefault, optionalNullable } from "@/lib/validation-schemas";

export const SaveGoalMapOutput = Schema.Struct({
	errors: Schema.Array(Schema.String),
	warnings: Schema.Array(Schema.String),
	propositions: Schema.Array(Schema.String),
	published: Schema.Boolean,
});

export type SaveGoalMapOutput = typeof SaveGoalMapOutput.Type;

export const NEW_GOAL_MAP_ID = "new";

export const PositionSchema = Schema.Struct({
	x: Schema.Number,
	y: Schema.Number,
});

export const NodeDataSchema = Schema.Struct({
	label: optionalNullable(Schema.String),
	propositionType: optionalNullable(Schema.String),
	description: optionalNullable(Schema.String),
	examples: optionalNullable(Schema.Array(Schema.String)),
});

export const EdgeDataSchema = Schema.Struct({
	label: optionalNullable(Schema.String),
	relationshipType: optionalNullable(Schema.String),
});

export const NodeSchema = Schema.Struct({
	id: Schema.String,
	type: optionalNullable(Schema.String),
	position: PositionSchema,
	data: NodeDataSchema,
	width: optionalNullable(Schema.Number),
	height: optionalNullable(Schema.Number),
});

export const EdgeSchema = Schema.Struct({
	id: Schema.String,
	source: Schema.String,
	target: Schema.String,
	type: optionalNullable(Schema.String),
	label: optionalNullable(Schema.String),
	data: optionalNullable(EdgeDataSchema),
});

export class GoalMapValidationError extends Data.TaggedError("GoalMapValidationError")<{
	errors: string[];
	warnings: string[];
}> {}

export { GoalMapNotFoundError };

export class GoalMapAccessDeniedError extends Data.TaggedError("GoalMapAccessDeniedError")<{
	readonly goalMapId: string;
	readonly userId: string;
}> {}

export const GetGoalMapInput = Schema.Struct({
	goalMapId: NonEmpty("Goal map ID"),
});

export type GetGoalMapInput = typeof GetGoalMapInput.Type;

export const SaveGoalMapInput = Schema.Struct({
	goalMapId: NonEmpty("Goal map ID"),
	title: NonEmpty("Title"),
	description: optionalNullable(NonEmpty("Description")),
	nodes: Schema.Array(NodeSchema),
	edges: Schema.Array(EdgeSchema),
	topicId: optionalNullable(NonEmpty("Topic ID")),
	materialText: optionalNullable(Schema.String),
	materialImages: optionalNullable(Schema.Array(Schema.Any)),
	publish: optionalDefault(Schema.Boolean, () => false),
});

export type SaveGoalMapInput = typeof SaveGoalMapInput.Type;

export type GoalMap = {
	id: string;
	title: string;
	description: string | null;
	teacherId: string;
	topicId: string | null;
	kitId?: string | null;
	nodes: readonly Schema.Schema.Type<typeof NodeSchema>[];
	edges: readonly Schema.Schema.Type<typeof EdgeSchema>[];
	createdAt: number | undefined;
	updatedAt: number | undefined;
};

export const ListGoalMapsByTopicInput = Schema.Struct({
	topicId: optionalNullable(NonEmpty("Topic ID")),
});

export type ListGoalMapsByTopicInput = typeof ListGoalMapsByTopicInput.Type;

export const MaterialImageSchema = Schema.Struct({
	id: Schema.String,
	url: Schema.String,
	name: Schema.String,
	size: Schema.Number,
	type: Schema.String,
	uploadedAt: Schema.Number,
});

export type MaterialImage = typeof MaterialImageSchema.Type;

export const DeleteGoalMapInput = Schema.Struct({
	goalMapId: NonEmpty("Goal map ID"),
});

export type DeleteGoalMapInput = typeof DeleteGoalMapInput.Type;

export const UpdateMaterialInput = Schema.Struct({
	goalMapId: NonEmpty("Goal map ID"),
	materialText: optionalNullable(Schema.String),
	materialImages: optionalNullable(Schema.Array(Schema.Any)),
});

export type UpdateMaterialInput = typeof UpdateMaterialInput.Type;
