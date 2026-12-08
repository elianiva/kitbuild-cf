import { Context, Effect, Layer, Schema } from "effect";

export class StorageError extends Schema.TaggedError<StorageError>()("StorageError", {
	key: Schema.String,
	message: Schema.String,
}) {}

const make = Effect.sync(() => {
	const getBucket = Effect.promise(() =>
		import("cloudflare:workers").then(({ env }) => env.MATERIAL_IMAGES),
	);

	const get = (key: string) =>
		getBucket.pipe(
			Effect.flatMap((bucket) =>
				Effect.tryPromise({
					try: () => bucket.get(key),
					catch: (e) =>
						new StorageError({
							key,
							message: `R2 GET failed: ${String(e)}`,
						}),
				}),
			),
		);

	const put = (key: string, data: ArrayBuffer, contentType: string) =>
		getBucket.pipe(
			Effect.flatMap((bucket) =>
				Effect.tryPromise({
					try: () =>
						bucket.put(key, data, {
							httpMetadata: { contentType },
						}),
					catch: (e) =>
						new StorageError({
							key,
							message: `R2 PUT failed: ${String(e)}`,
						}),
				}),
			),
		);

	return { get, put } as const;
});

export class StorageService extends Context.Service<StorageService, Effect.Success<typeof make>>()(
	"app/StorageService",
) {
	static readonly layer = Layer.effect(StorageService, make);
}
