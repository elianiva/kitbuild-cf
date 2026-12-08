import { createClient } from "@libsql/client";

// Prints INSERT statements for the essential tables of a local SQLite file.
// Usage: tsx scripts/seed/essential-sql.ts file:/path/to.db > essential.sql
const client = createClient({ url: process.argv[2] ?? "file:test.db" });
const quote = (v: unknown) =>
	v === null || v === undefined
		? "NULL"
		: typeof v === "number" || typeof v === "bigint"
			? String(v)
			: `'${String(v).replaceAll("'", "''")}'`;

for (const table of ["user", "account", "cohorts", "whitelist_entries"]) {
	const { rows, columns } = await client.execute(`SELECT * FROM "${table}"`);
	for (const row of rows) {
		const values = columns.map((c) => quote(row[c]));
		console.log(
			`INSERT OR IGNORE INTO "${table}" (${columns.map((c) => `"${c}"`).join(", ")}) VALUES (${values.join(", ")});`,
		);
	}
}
