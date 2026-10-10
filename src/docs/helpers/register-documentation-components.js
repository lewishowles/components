/**
 * Globally register each of our documentation view components helper
 * components, such as `component-page`, which form the structure of each
 * documentation page.
 *
 * @param  {App}  app
 *     The instance of the Vue app.
 */
export default function registerDocComponents(app) {
	// The docs fragments available for global registration.
	const modules = import.meta.glob("@/docs/views/fragments/**/*.vue", { eager: true });

	for (const path in modules) {
		// The component exported by this fragment module.
		const component = modules[path].default;

		if (!component) {
			continue;
		}

		/**
		 * Convert a fragment filename to its Vue component tag name.
		 *
		 * @param  {string}  string
		 *     The fragment filename to convert.
		 *
		 * @returns  {string}
		 *     The kebab-case tag name.
		 */
		const kebabCase = (string) =>
			string
				.replace(/([a-z0-9])([A-Z])/g, "$1-$2")
				.replace(/[\s_]+/g, "-")
				.toLowerCase();

		// The fragment filename used as its registration name.
		const fileName = path.split("/").pop().replace(".vue", "");
		// The tag name under which the fragment is registered.
		const componentName = kebabCase(fileName);

		app.component(componentName, component);
	}
}
