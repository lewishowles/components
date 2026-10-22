// @vitest-environment node
import { describe, expect, test } from "vite-plus/test";
import { getComponentManifest } from "./component-manifest.js";
import { createNamedExports } from "./plugins/create-named-exports.js";

describe("getComponentManifest", () => {
	test("Returns at least one entry", () => {
		const manifest = getComponentManifest();

		expect(manifest.length).toBeGreaterThan(0);
	});

	test("Each entry has tag, name, path, and internal status", () => {
		const manifest = getComponentManifest();

		for (const entry of manifest) {
			expect(entry).toMatchObject({
				tag: expect.any(String),
				name: expect.any(String),
				path: expect.any(String),
				internal: expect.any(Boolean),
			});
		}
	});

	test("Marks components in fragments folders as internal and their parents as public", () => {
		const manifest = getComponentManifest();
		const byName = new Map(manifest.map((entry) => [entry.name, entry]));

		expect(byName.get("DataTableRow")?.internal).toBe(true);
		expect(byName.get("FormErrorSummary")?.internal).toBe(true);
		expect(byName.get("FormFlowReview")?.internal).toBe(true);
		expect(byName.get("DataTable")?.internal).toBe(false);
		expect(byName.get("FormFlow")?.internal).toBe(false);
	});

	test("Keeps internal fragments out of public exports and resolver entries", () => {
		const plugin = createNamedExports();
		const namedExports = plugin.load(plugin.resolveId("virtual:components-named"));
		const resolverManifest = plugin.load(plugin.resolveId("virtual:components-manifest"));
		const manifest = getComponentManifest();

		for (const { name, internal } of manifest) {
			const namedExport = `export { default as ${name} }`;
			const resolverEntry = `"name":"${name}"`;

			if (internal) {
				expect(namedExports).not.toContain(namedExport);
				expect(resolverManifest).not.toContain(resolverEntry);
			} else {
				expect(namedExports).toContain(namedExport);
				expect(resolverManifest).toContain(resolverEntry);
			}
		}
	});

	test("Excludes .fixture.vue files", () => {
		const manifest = getComponentManifest();
		const hasFixture = manifest.some(({ tag }) => tag.endsWith(".fixture"));

		expect(hasFixture).toBe(false);
	});

	test("Excludes non-.vue files", () => {
		const manifest = getComponentManifest();
		const hasNonVue = manifest.some(({ path }) => !path.endsWith(".vue"));

		expect(hasNonVue).toBe(false);
	});
});
