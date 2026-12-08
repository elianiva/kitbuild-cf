import { defineConfig } from "vite-plus";

export default defineConfig({
	test: {
		// Vitest v4 compatibility: preserve mock call history.
		// Remove after tests no longer rely on calls from setup or earlier tests.
		// https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
		// https://vitest.dev/guide/migration/#clearmocks-is-enabled-by-default
		clearMocks: false,
		environment: "jsdom",
		include: ["**/*.ignored"], // Don't run any tests by default - use test:ui or test:service
		globals: true,
		setupFiles: ["src/__tests__/setup/ui.ts"],
		alias: {
			"@": new URL("./src/", import.meta.url).pathname,
			"cloudflare:workers": new URL(
				"./src/__tests__/mocks/cloudflare-workers.ts",
				import.meta.url,
			).pathname,
		},
		coverage: {
			provider: "v8",
			reporter: ["text", "json", "html", "lcov"],
			include: ["src/**/*.{ts,tsx}"],
			exclude: [
				"node_modules/",
				"src/__tests__/",
				"**/*.test.ts",
				"**/*.test.tsx",
				"**/*.d.ts",
				"src/**/*.stories.tsx",
			],
		},
	},
});
