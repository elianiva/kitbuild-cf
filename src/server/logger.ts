import { Cause, Logger, References } from "effect";

// Structured JSON logger for Cloudflare Workers.
// Outputs JSON lines parseable by wrangler tail.
// Avoids console.group (no-op in workerd) used by Logger.consolePretty.
const JsonLogger = Logger.make<unknown, void>(({ logLevel, message, cause, fiber }) => {
	const entry: Record<string, unknown> = {
		level: logLevel,
		message: String(message),
	};

	for (const [key, value] of Object.entries(fiber.getRef(References.CurrentLogAnnotations))) {
		entry[key] = value;
	}

	for (const reason of cause.reasons) {
		if (Cause.isFailReason(reason)) {
			entry.error = String(reason.error);
		} else if (Cause.isDieReason(reason)) {
			entry.defect = String(reason.defect);
		} else {
			entry.interrupted = true;
		}
	}

	console.log(JSON.stringify(entry));
});

export const LoggerLive = Logger.layer([JsonLogger]);
