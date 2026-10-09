<template>
	<form-wrapper v-model="formData" v-bind="{ rules }" @submit="saveProfile">
		<form-field name="name">
			Full name

			<template #help>Use the name you want shown on your account.</template>
		</form-field>

		<form-field
			name="email"
			type="email"
			v-bind="{
				inputAttributes: {
					autocomplete: 'email',
				},
			}"
		>
			Email address
		</form-field>

		<template #submit-button-label>Save profile</template>
	</form-wrapper>
</template>

<script setup>
/**
 * Show profile fields with form-level validation and a submit callback.
 */

// The parent observes the form's values through v-model.
const formData = defineModel({
	/**
	 * Provide empty values before the profile is edited.
	 *
	 * @returns  {object}
	 *     Empty starting values.
	 */
	default: () => ({}),
});

// The wrapper checks these field rules before submission.
const rules = {
	name: [{ rule: "required", message: "Enter your full name." }],
	email: [{ rule: "required", message: "Enter your email address." }],
};

/**
 * Save valid profile data.
 *
 * @param  {object}  values
 *     Submitted form values.
 */
function saveProfile(values) {
	// Replace this placeholder with an API call to save the values.
	void values;
}
</script>
