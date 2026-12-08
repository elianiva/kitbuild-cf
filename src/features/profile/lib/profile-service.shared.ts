import { Schema, Struct } from "effect";

import { NonEmpty } from "@/lib/validation-schemas";

export const ProfileSchema = Schema.Struct({
	name: NonEmpty("Name"),
	age: Schema.NullOr(Schema.Number),
	jlptLevel: Schema.Literals(["N5", "N4", "N3", "N2", "N1", "None"]),
	japaneseLearningDuration: Schema.NullOr(Schema.Number),
	previousJapaneseScore: Schema.NullOr(Schema.Number),
	mediaConsumption: Schema.NullOr(Schema.Number),
	motivation: Schema.NullOr(Schema.String),
});

export const JlptLevelSchema = Schema.Literals(["N5", "N4", "N3", "N2", "N1", "None"]);

export type JlptLevel = typeof JlptLevelSchema.Type;

export const UpdateProfileInput = ProfileSchema.mapFields(Struct.map(Schema.optional));

export type UpdateProfileInput = typeof UpdateProfileInput.Type;
