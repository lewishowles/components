/**
 * Determine if the provided class string (which may contain one or more
 * classes) contains a Tailwind text size class.
 *
 * @param  {string}  classString
 *     The class string to test.
 *
 * @returns  {boolean}
 *     Whether the string contains a Tailwind text size class.
 */
export function containsTextSizeClass(classString) {
	// Match a Tailwind text size utility, such as text-sm or md:text-2xl,
	// anywhere in the class string.
	const testRegex = /\btext-(xs|sm|base|lg|xl|\dxl)\b/;

	return testRegex.test(classString);
}
