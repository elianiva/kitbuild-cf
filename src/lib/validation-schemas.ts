import { Effect, Option, Predicate, Schema, SchemaGetter } from "effect";

export const messages = {
	required: (field: string) => `${field} is required`,
	minLength: (field: string, min: number) => `${field} must be at least ${min} characters`,
	maxLength: (field: string, max: number) => `${field} must be at most ${max} characters`,
	pattern: (field: string, description: string) => `${field} ${description}`,
	email: () => "Please enter a valid email address",
	password: {
		minLength: (min: number) => `Password must be at least ${min} characters`,
		uppercase: () => "Password must include at least one uppercase letter",
		lowercase: () => "Password must include at least one lowercase letter",
		numberOrSpecial: () => "Password must include at least one number or special character",
	},
	confirmPassword: () => "Passwords do not match",
	consent: () => "You must give consent to participate in this research",
} as const;

/** Optional key that also accepts `null`; `null` decodes to a missing value. */
export const optionalNullable = <S extends Schema.Top>(schema: S) =>
	Schema.optional(Schema.NullOr(schema)).pipe(
		Schema.decodeTo(Schema.optional(schema), {
			decode: SchemaGetter.transformOptional(Option.filter(Predicate.isNotNull)),
			encode: SchemaGetter.passthrough(),
		}),
	);

/** Optional key on the encoded side that decodes to `makeDefault()` when missing. */
export const optionalDefault = <S extends Schema.Top & { readonly DecodingServices: never }>(
	schema: S,
	makeDefault: () => S["Type"],
) => schema.pipe(Schema.withDecodingDefaultType(Effect.sync(makeDefault)));

export const Email = Schema.String.check(
	Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: messages.email() }),
);

export const Password = (minLength = 8) =>
	Schema.String.check(
		Schema.isMinLength(minLength, { message: messages.password.minLength(minLength) }),
	);

export const NonEmpty = (fieldName: string) =>
	Schema.String.check(Schema.isMinLength(1, { message: messages.required(fieldName) }));

export const MinLength = (fieldName: string, min: number) =>
	Schema.String.check(Schema.isMinLength(min, { message: messages.minLength(fieldName, min) }));

export const MaxLength = (fieldName: string, max: number) =>
	Schema.String.check(Schema.isMaxLength(max, { message: messages.maxLength(fieldName, max) }));

export const LengthBetween = (fieldName: string, min: number, max: number) =>
	Schema.String.check(
		Schema.isMinLength(min, { message: messages.minLength(fieldName, min) }),
		Schema.isMaxLength(max, { message: messages.maxLength(fieldName, max) }),
	);

export const RequiredString = Schema.String.check(
	Schema.isMinLength(1, { message: "This field is required" }),
);
