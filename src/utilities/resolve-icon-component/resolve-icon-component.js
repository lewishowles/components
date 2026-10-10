import { isNonEmptyString } from "@lewishowles/helpers/string";
import { componentIcons } from "virtual:component-icons";

/**
 * Resolve a built-in icon tag to its component, while preserving custom global
 * component names.
 *
 * @param  {string}  icon
 *     The icon component tag to resolve.
 *
 * @returns  {object | string}
 *     The built-in component, or the original icon name.
 */
export function resolveIconComponent(icon) {
	if (!isNonEmptyString(icon)) {
		return icon;
	}

	return componentIcons[icon] ?? icon;
}
