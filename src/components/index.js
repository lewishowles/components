// Load the Vue components from the library's file structure.
const modules = import.meta.glob("./**/*.vue", { eager: true });
// Component names paired with their Vue definitions.
const components = {};

for (const path in modules) {
	// Use each component's file name as its registration name.
	const name = path.split("/").pop()?.replace(".vue", "");

	if (name) {
		components[name] = modules[path].default;
	}
}

// Create a Vue plugin to globally register each component.
const componentLibrary = {
	/**
	 * Register the library components with a Vue app.
	 *
	 * @param  {object}  app
	 *     The Vue app receiving the components.
	 */
	install(app) {
		Object.keys(components).forEach((name) => {
			app.component(name, components[name]);
		});
	},
};

export default componentLibrary;
