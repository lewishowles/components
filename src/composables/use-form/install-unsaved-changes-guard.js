import { hasDirtyForms } from "./dirty-forms-registry.js";

/**
 * Install one app-wide navigation guard that blocks routing away while any
 * useForm instance is dirty. Call it once when the app builds its router; every
 * useForm instance with unsavedChangesGuard enabled (the default) contributes
 * to the shared count.
 *
 * The router instance is passed in rather than imported, so the library has no
 * dependency on vue-router.
 *
 * @param  {object}  router
 *     A Vue Router instance or equivalent with a `beforeEach` method.
 * @param  {object}  [options]
 *     The optional confirmation settings.
 * @param  {string}  [options.message]
 *     The message shown in the confirm dialog before blocking navigation.
 */
export function installUnsavedChangesGuard(router, options = {}) {
	// The confirmation text, using the default when none is supplied.
	const { message = "You have unsaved changes. Are you sure you want to leave?" } = options;

	router.beforeEach(() => {
		if (!hasDirtyForms()) {
			return true;
		}

		return window.confirm(message);
	});
}
