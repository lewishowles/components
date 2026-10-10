import { copyFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Prepare the docs build for GitHub Pages: copy index.html to 404.html so
 * client-side routes resolve on a hard refresh, and add a .nojekyll file so
 * paths beginning with an underscore are served.
 *
 * @returns  {object}
 *     The Vite plugin for the docs build.
 */
export function prepareDocsForPages() {
	// The built docs folder, known once Vite has resolved its config.
	let outputDirectory;

	return {
		name: "prepare-docs-for-pages",
		apply: "build",

		/**
		 * Record the output path after Vite resolves the build configuration.
		 *
		 * @param  {object}  config
		 *     The resolved Vite configuration.
		 */
		configResolved(config) {
			outputDirectory = resolve(config.root, config.build.outDir);
		},

		/**
		 * Copy `index.html` to `404.html` and write `.nojekyll` once the build
		 * has finished.
		 */
		closeBundle() {
			copyFileSync(`${outputDirectory}/index.html`, `${outputDirectory}/404.html`);
			writeFileSync(`${outputDirectory}/.nojekyll`, "");
		},
	};
}
