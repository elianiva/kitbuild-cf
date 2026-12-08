import { and, eq, isNull } from "drizzle-orm";
import { Data, Effect } from "effect";

import { Database } from "@/server/db/client";
import { user } from "@/server/db/schema/auth-schema";

import type { UpdateProfileInput } from "./profile-service.shared";

export class UserNotFoundError extends Data.TaggedError("UserNotFoundError")<{
	readonly userId: string;
}> {}

export const updateProfile = Effect.fn("updateProfile")(function* (
	userId: string,
	data: UpdateProfileInput,
) {
	const db = yield* Database;

	const existingRows = yield* db
		.select()
		.from(user)
		.where(and(eq(user.id, userId), isNull(user.deletedAt)))
		.limit(1);

	if (existingRows.length === 0) {
		return yield* new UserNotFoundError({ userId });
	}

	yield* db
		.update(user)
		.set({
			...(data.name !== undefined && { name: data.name }),
			...(data.age !== undefined && { age: data.age }),
			...(data.jlptLevel !== undefined && { jlptLevel: data.jlptLevel }),
			...(data.japaneseLearningDuration !== undefined && {
				japaneseLearningDuration: data.japaneseLearningDuration,
			}),
			...(data.previousJapaneseScore !== undefined && {
				previousJapaneseScore: data.previousJapaneseScore,
			}),
			...(data.mediaConsumption !== undefined && {
				mediaConsumption: data.mediaConsumption,
			}),
			...(data.motivation !== undefined && { motivation: data.motivation }),
		})
		.where(eq(user.id, userId));

	return true;
});
