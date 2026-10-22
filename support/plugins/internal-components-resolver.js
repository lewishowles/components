import { getComponentManifest } from "../component-manifest.js";

/**
 * Helps bundled components bring their own child components with them.
 *
 * Some library components use other library components inside their template,
 * such as `<ui-button>` or `<form-layout>`. Without this resolver, those child
 * components are only found if the whole library has been registered globally.
 * That means automatic imports can pull in the parent component but leave its
 * children missing.
 *
 * This resolver connects those internal component tags to their source files
 * while the library is being built. Each component then imports the children it
 * actually uses, so it works on its own and can still be tree-shaken.
 *
 * The component list comes from `getComponentManifest()` and includes internal
 * fragments. The package exports and the public resolver leave fragments out,
 * but this resolver must keep them, because parent components use fragment tags
 * without importing them.
 *
 * @returns  {object}
 *     The internal component resolver.
 */
export function internalComponentsResolver() {
	// Component source paths, keyed by both kebab-case tag and PascalCase name.
	const byName = new Map();

	for (const { tag, name, path } of getComponentManifest()) {
		byName.set(tag, path);
		byName.set(name, path);
	}

	return {
		type: "component",

		/**
		 * Find the source module for an internal component name.
		 *
		 * @param  {string}  name
		 *     The component tag or PascalCase export name.
		 *
		 * @returns  {object | undefined}
		 *     `{ from: path }` for a library component, or `undefined` for any
		 *     other name.
		 */
		resolve(name) {
			// The source path of the requested component, if it's in the
			// library.
			const path = byName.get(name);

			if (path) {
				return { from: path };
			}
		},
	};
}
