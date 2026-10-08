import { ref } from "vue";

// The shared count of dirty forms lets one navigation guard cover every
// `useForm` instance that opts into unsaved-changes tracking.
const dirtyFormCount = ref(0);

/**
 * Mark a form as dirty, contributing to the shared count.
 */
export function registerDirtyForm() {
	dirtyFormCount.value++;
}

/**
 * Mark a form as no longer dirty, removing its contribution to the shared
 * count.
 */
export function unregisterDirtyForm() {
	dirtyFormCount.value = Math.max(0, dirtyFormCount.value - 1);
}

/**
 * Whether any registered form is currently dirty.
 *
 * @returns  {boolean}
 *     Whether any registered form is dirty.
 */
export function hasDirtyForms() {
	return dirtyFormCount.value > 0;
}
