import { Layer } from "effect";

import { Auth } from "@/lib/auth";
import { RateLimiter } from "@/lib/rate-limiter";

import { DatabaseLive, DatabaseTest } from "./db/client";
import { LoggerLive } from "./logger";
import { StorageService } from "./storage/storage-service";

export const AppLayer = Layer.mergeAll(
	Layer.provideMerge(Auth.layer, DatabaseLive),
	StorageService.layer,
	RateLimiter.layer,
	LoggerLive,
);

export const AppLayerTest = Layer.mergeAll(
	Layer.provideMerge(Auth.layer, DatabaseTest),
	StorageService.layer,
	RateLimiter.layer,
	LoggerLive,
);
