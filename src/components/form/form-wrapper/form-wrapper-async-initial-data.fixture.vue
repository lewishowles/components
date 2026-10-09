<template>
	<form-wrapper v-model="formData" :initial-data="initialData" :record-id="recordId">
		<template #pre-form>
			<div class="mb-6 flex gap-2">
				<button type="button" class="button--muted" @click="resolveInitialRecord">
					Load first record
				</button>
				<button type="button" class="button--muted" @click="loadNextRecord">
					Load next record
				</button>
			</div>
		</template>

		<form-field v-model="formData.username" v-bind="{ name: 'username', required: true }">
			Username
		</form-field>

		<template #submit-button-label>Save</template>
	</form-wrapper>
</template>

<script setup>
/**
 * Test how a form waits for initial data and handles a later record change.
 */
import { ref } from "vue";

// The values edited by the mounted form.
const formData = defineModel({
	/**
	 * Provide empty values before the record data resolves.
	 *
	 * @returns  {object}
	 *     Empty starting values.
	 */
	default: () => ({}),
});

// The record data supplied after a test action.
const source = ref(null);
// The current record's ID. Changing it reseeds a clean form.
const recordId = ref(1);
/**
 * Supply data that may arrive after the form mounts.
 *
 * @returns  {object|null}
 *     The currently available record data.
 */
const initialData = () => source.value;

/**
 * Resolve the first record after the form has already mounted.
 */
function resolveInitialRecord() {
	source.value = { username: "Alice" };
}

/**
 * Change the record identity before its replacement data becomes available.
 */
async function loadNextRecord() {
	recordId.value = 2;
	source.value = null;

	await Promise.resolve();

	source.value = { username: "Bob" };
}
</script>
