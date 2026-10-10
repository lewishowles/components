import { internalComponentsResolver } from "./internal-components-resolver.js";
import Components from "unplugin-vue-components/vite";

/**
 * Configure automatic imports for library components used by other components.
 *
 * @returns  {object}
 *     The component auto-import plugin.
 */
export function componentAutoImports() {
	return Components({
		dirs: [],
		dts: false,
		resolvers: [internalComponentsResolver()],
	});
}
