import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { toPascalCase } from "@lewishowles/helpers/string";

// The folder of component source files, including internal fragments.
const componentsRoot = fileURLToPath(new URL("../src/components", import.meta.url));

/**
 * Walk `src/components`, collecting every `.vue` file except test fixtures.
 *
 * Each entry pairs the registered tag, its PascalCase export name, and an
 * absolute path to the source file. Components under a `fragments/` folder are
 * marked internal so public exports can exclude them while the build resolver
 * can still import them.
 *
 * @returns  {Array<{ tag: string, name: string, path: string, internal: boolean }>}
 */
export function getComponentManifest() {
	// The components found so far, sorted by export name before
	// returning.
	const manifest = [];

	/**
	 * Walk component directories and add Vue files to the manifest.
	 *
	 * @param  {string}  directory
	 *     The directory to scan.
	 * @param  {boolean}  internal
	 *     Whether the directory sits inside a fragments folder.
	 */
	function walk(directory, internal) {
		for (const entry of readdirSync(directory, { withFileTypes: true })) {
			// The full path of the current directory entry.
			const entryPath = path.join(directory, entry.name);

			if (entry.isDirectory()) {
				// Skip test fixtures, which aren't used as part of the actual
				// library.
				if (entry.name === "test-fixtures") {
					continue;
				}

				walk(entryPath, internal || entry.name === "fragments");

				continue;
			}

			if (!entry.name.endsWith(".vue") || entry.name.endsWith(".fixture.vue")) {
				continue;
			}

			// The component's kebab-case tag, taken from its filename.
			const tag = entry.name.replace(/\.vue$/, "");

			manifest.push({ tag, name: toPascalCase(tag), path: entryPath, internal });
		}
	}

	walk(componentsRoot, false);

	return manifest.sort((a, b) => a.name.localeCompare(b.name));
}
