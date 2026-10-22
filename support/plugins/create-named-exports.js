import { getComponentManifest } from "../component-manifest.js";

// `virtual:components-named`: static default re-exports, one per component,
// re-exported from `src/index.js` so consumers can tree-shake named imports.
const NAMED_ID = "virtual:components-named";
// `virtual:components-manifest`: the `[{ tag, name }]` table baked into the
// `unplugin-vue-components` resolver so it can map tags to library exports
// without reading our source at the consumer's build time.
const MANIFEST_ID = "virtual:components-manifest";
// `virtual:component-icons`: the runtime icon registry used by components
// that accept icon names as strings.
const ICONS_ID = "virtual:component-icons";
/**
 * Add the `\0` prefix that Rollup uses to mark a module ID as virtual, so other
 * plugins leave it alone.
 *
 * @param  {string}  id
 *     The public virtual module ID.
 *
 * @returns  {string}
 *     The internal module ID.
 */
const resolved = (id) => `\0${id}`;

/**
 * Provide generated modules that let projects import only the components they
 * actually use. All three use the same component list.
 *
 * - `virtual:components-named`: One `export { default as Name } from "…"` line
 *   per component. The `install()` plugin registers everything via an eager
 *   glob (not tree-shakeable); these static re-exports let a project's bundler
 *   keep one component and drop the rest.
 *
 * - `virtual:components-manifest`: The `[{ tag, name }]` table consumed by the
 *   resolver entry, inlined into `dist/resolver.js` at build time.
 *
 * - `virtual:component-icons`: The `{ tag: Component }` object used internally
 *   by components that accept icon names as string props.
 *
 * @returns  {object}
 *     The virtual module plugin.
 */
export function createNamedExports() {
	return {
		name: "create-named-exports",

		/**
		 * Resolve the three generated virtual module IDs.
		 *
		 * @param  {string}  id
		 *     The requested virtual module ID.
		 *
		 * @returns  {string | undefined}
		 *     The internal ID for a generated module.
		 */
		resolveId(id) {
			if (id === NAMED_ID || id === MANIFEST_ID || id === ICONS_ID) {
				return resolved(id);
			}
		},

		/**
		 * Build the requested module from the current component manifest.
		 *
		 * @param  {string}  id
		 *     The resolved virtual module ID.
		 *
		 * @returns  {string | undefined}
		 *     The generated module source.
		 */
		load(id) {
			if (id === resolved(NAMED_ID)) {
				return getComponentManifest()
					.filter(({ internal }) => !internal)
					.map(({ name, path }) => `export { default as ${name} } from ${JSON.stringify(path)};`)
					.join("\n");
			}

			if (id === resolved(MANIFEST_ID)) {
				// Each component's tag and export name, for the public
				// resolver.
				const manifest = getComponentManifest()
					.filter(({ internal }) => !internal)
					.map(({ tag, name }) => ({ tag, name }));

				return `export const componentManifest = ${JSON.stringify(manifest)};`;
			}

			if (id === resolved(ICONS_ID)) {
				// The icon components, which make up the runtime icon registry.
				const icons = getComponentManifest().filter(
					({ tag, internal }) => !internal && tag.startsWith("icon-"),
				);

				// One `tag: Component` line per icon in the registry object.
				const entries = icons.map(({ tag, name }) => `${JSON.stringify(tag)}: ${name}`).join(",\n");

				// One import statement per icon component.
				const imports = icons
					.map(({ name, path }) => `import ${name} from ${JSON.stringify(path)};`)
					.join("\n");

				return `${imports}\n\nexport const componentIcons = {\n${entries}\n};`;
			}
		},
	};
}
