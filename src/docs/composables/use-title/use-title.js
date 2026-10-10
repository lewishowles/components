import { isNonEmptyString } from "@lewishowles/helpers/string";
import { ref, unref, watchEffect } from "vue";

// The site title, which ends every page title and stands alone when
// a page sets none.
const baseTitle = document.title || "Components | A library of beautiful components";
// The current document title, shared by every page.
const title = ref(baseTitle);

/**
 * Interact with the current page title.
 *
 * @returns  {object}
 *     The current title and a function to update it.
 */
export default function useTitle() {
	/**
	 * Set a new title, if the provided title is valid. The new title combines
	 * the provided title with the base title.
	 *
	 * @param  {string}  newTitle
	 *     The new title to set.
	 */
	function setTitle(newTitle) {
		// The page title after resolving a possible ref.
		const internalTitle = unref(newTitle);

		if (!isNonEmptyString(internalTitle)) {
			title.value = baseTitle;

			return;
		}

		title.value = [internalTitle, baseTitle].join(" | ");
	}

	// When our internal title changes, update the document title.
	watchEffect(() => {
		document.title = title.value;
	});

	return {
		title,
		setTitle,
	};
}
