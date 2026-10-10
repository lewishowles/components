import { useStorage } from "@vueuse/core";

/**
 * Keep track of the user's "translation mode" preference.
 *
 * @returns  {object}
 *     The stored translation mode and translation path prefix.
 */
export default function useTranslationMode() {
	// Whether to use translation mode.
	const useTranslation = useStorage("lh:use-translation-mode", false);

	// The prefix added to translation paths while translation mode is active.
	const translationPathPrefix = useStorage(
		"lh:translation-path-prefix",
		"path.to.your.translation",
	);

	return {
		useTranslation,
		translationPathPrefix,
	};
}
