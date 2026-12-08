import { and, eq, isNull } from "drizzle-orm";
import { Effect, Schema } from "effect";

import { randomString } from "@/lib/utils";
import { NonEmpty, optionalNullable } from "@/lib/validation-schemas";
import { Database } from "@/server/db/client";
import { topics } from "@/server/db/schema/app-schema";

export const TopicSchema = Schema.Struct({
	id: NonEmpty("Topic ID"),
	title: NonEmpty("Title"),
	description: Schema.optionalKey(Schema.NullOr(NonEmpty("Description"))),
});

export type Topic = typeof TopicSchema.Type;

export const CreateTopicInput = Schema.Struct({
	title: NonEmpty("Title"),
	description: optionalNullable(NonEmpty("Description")),
});

export type CreateTopicInput = typeof CreateTopicInput.Type;

export const listTopics = Effect.fn("listTopics")(function* () {
	const db = yield* Database;
	const rows = yield* db
		.select({
			id: topics.id,
			title: topics.title,
			description: topics.description,
		})
		.from(topics)
		.where(isNull(topics.deletedAt))
		.orderBy(topics.title);

	return rows;
});

export const createTopic = Effect.fn("createTopic")(function* (data: CreateTopicInput) {
	const db = yield* Database;
	yield* db.insert(topics).values({
		id: randomString(),
		title: data.title,
		description: data.description,
	});

	return true;
});

export const deleteTopic = Effect.fn("deleteTopic")(function* (topicId: string) {
	const db = yield* Database;
	yield* db
		.update(topics)
		.set({ deletedAt: new Date() })
		.where(and(eq(topics.id, topicId), isNull(topics.deletedAt)));
	return true;
});
