import{C as e,Ct as t,M as n,O as r,V as i,X as a,c as o,h as s,it as c,m as l,s as u,v as d}from"./runtime-core.esm-bundler-B634UAZz.js";import{a as f,i as p,r as m}from"./index-CJUecoeK.js";var h=`<template>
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
<\/script>
`,g={__name:`playground-form-wrapper`,setup(t){let u=a(null);return(t,a)=>{let d=n(`component-playground`);return r(),o(d,e({copy:c(h),componentModel:u.value},{id:`playground-form-wrapper`}),{title:i(()=>[...a[1]||=[l(`Form wrapper`,-1)]]),default:i(()=>[s(p,{modelValue:u.value,"onUpdate:modelValue":a[0]||=e=>u.value=e},null,8,[`modelValue`])]),_:1},16)}}},_=`<template>
	<form-wrapper v-model="formData" v-bind="{ compact: true, rules }" @submit="saveSettings">
		<form-fieldset>
			<template #title>Personal details</template>
			<template #introduction>Basic information used to identify your account.</template>

			<form-field name="name">Full name</form-field>

			<form-field name="email" type="email">Email address</form-field>
		</form-fieldset>

		<form-fieldset>
			<template #title>Preferences</template>

			<form-field
				name="language"
				type="select"
				v-bind="{
					options: [
						{ value: 'en', label: 'English' },
						{ value: 'fr', label: 'French' },
						{ value: 'de', label: 'German' },
					],
				}"
			>
				Language
			</form-field>
		</form-fieldset>

		<template #submit-button-label>Save settings</template>
	</form-wrapper>
</template>

<script setup>
/**
 * Show compact fieldsets with form-level validation.
 */

// The field values edited in this example.
const formData = defineModel({
	/**
	 * Provide empty values before the settings are edited.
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
 * Receive valid settings when the form is submitted.
 *
 * @param  {object}  values
 *     The submitted settings.
 */
function saveSettings(values) {
	void values;
}
<\/script>
`,v={__name:`playground-compact-form-wrapper`,setup(t){let u=a(null);return(t,a)=>{let d=n(`component-playground`);return r(),o(d,e({copy:c(_),componentModel:u.value},{id:`playground-compact-form-wrapper`}),{title:i(()=>[...a[1]||=[l(`Compact form`,-1)]]),default:i(()=>[s(m,{modelValue:u.value,"onUpdate:modelValue":a[0]||=e=>u.value=e},null,8,[`modelValue`])]),_:1},16)}}},y=`<template>
	<form-wrapper v-model="formData" v-bind="{ initialData, recordId }">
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

		<form-field v-model="formData.username" v-bind="{ name: 'username' }">Username</form-field>

		<template #submit-button-label>Save</template>
	</form-wrapper>
</template>

<script setup>
/**
 * Show a form whose data loads after it mounts and can switch records.
 */
import { computed, ref } from "vue";

// The values edited by the form.
const formData = defineModel({
	/**
	 * Provide empty values before the record data resolves.
	 *
	 * @returns  {object}
	 *     Empty starting values.
	 */
	default: () => ({}),
});

// The source data.
const source = ref(null);
// The ID of the current "record".
const recordId = ref(1);
// The form waits for source data instead of seeding from v-model.
const initialData = computed(() => source.value);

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
<\/script>
`,b={__name:`playground-async-initial-data`,setup(t){let u=a({});return(t,a)=>{let d=n(`component-playground`);return r(),o(d,e({copy:c(y),componentModel:u.value},{id:`playground-async-initial-data`}),{title:i(()=>[...a[1]||=[l(`Async initial data`,-1)]]),default:i(()=>[s(f,{modelValue:u.value,"onUpdate:modelValue":a[0]||=e=>u.value=e},null,8,[`modelValue`])]),_:1},16)}}},x=`import { useForm } from "@lewishowles/components/composables";

const {
	fieldErrorsFor,
	isFieldRequired,
	isReadonly,
	registerField,
	updateFieldValue,
} = useForm({
	initialData: modelValue,
	rules: props.rules,
	onSubmit: (data) => emit("submit", data),
	errorSummaryElement,
	generalErrorsElement,
	submitButtonRef,
});

provide("form", {
	fieldErrorsFor,
	isFieldRequired,
	isReadonly,
	registerField,
	updateFieldValue,
});`,S=`const fieldErrors = { date: "The date must be in the future", email: ["The email address provided already exists"], };`,C=`<form-wrapper v-bind="{ readonly: true }">…</form-wrapper>`,w=`<form-wrapper v-bind="{ compact: true }">…</form-wrapper>`,T=`const timeSettings = { type: "time", inputAttributes: { step: 900 } };
const fields = {
	startTime: { ...timeSettings },
	endTime: { ...timeSettings },
};

<form-wrapper :fields="fields">
	<form-field name="startTime">Start time</form-field>
	<form-field name="endTime" :input-attributes="{ step: 1800 }">End time</form-field>
</form-wrapper>`,E=`<form-wrapper :fields="{ startDate: { type: 'date', valueType: 'epoch-milliseconds' } }">
	<form-field name="startDate">Start date</form-field>
</form-wrapper>`,D=`<form-wrapper v-bind="{ fieldTypes: { age: 'nullable-number' } }">…</form-wrapper>`,O=`import { computed } from "vue";
import { mapFormData } from "@lewishowles/components/composables";

const initialData = computed(() => {
	if (!record.value) {
		return null;
	}

	return mapFormData(record.value, {
		fields: { firstName: "first_name", age: "age" },
	});
});

<form-wrapper v-model="formData" v-bind="{ fieldTypes: { age: 'nullable-number' }, initialData }">…</form-wrapper>`,k=`const rules = {
	confirmPassword: [{ rule: "same", field: "password", message: "Passwords must match" }],
	endDate: [{ rule: "custom", validate: (value, formData) => !value || !formData.startDate || value > formData.startDate, message: "End date must be after the start date" }],
};

<form-wrapper v-bind="{ rules }">

</form-wrapper>
`,A=`import { z } from "zod";

const schema = z.object({
	email: z.string().min(1, "Enter your email address").email("Enter a valid email address"),
});

<form-wrapper v-bind="{ schema }">

</form-wrapper>
`,j=`[{ rule: "required", message: "Enter your name so we know what to call you" }]`,M=`[{ rule: "accepted", message: "Accept the terms to continue" }]`,N=`[{ rule: "email", message: "We need an email address to set up your account" }]`,P=`[{ rule: "size", size: 11, message: "Your phone number should be 11 digits long" }]`,F=`[{ rule: "min", min: 11, message: "Your phone number should be at least 11 digits long" }]`,I=`[{ rule: "max", max: 11, message: "Your phone number should be no more than 11 digits long" }]`,L=`[{ rule: "between", min: 5, max: 8, message: "Your post code should be between 5 and 8 characters" }]`,R=`[{ rule: "in", options: ["a", "b", "c"], message: "Your choice should be a, b, or c" }]`,z=`[{ rule: "not_in", options: ["a", "b", "c"], message: "Your choice should not include a, b, or c" }]`,B=`[{ rule: "regexp", regexp: /[abc]+/, message: "Your ID should only contain the letters a, b, and c" }]`,V=`[{ rule: "same", field: "password", message: "Passwords must match" }]`,H=`[{ rule: "custom", validate: (value, formData) => value > formData.startDate, message: "End date must be after the start date" }]`,U=`[
	(v) => !!v || "Enter your name",
	(v) => /^[a-z]+$/i.test(v) || "Name must only contain letters",
]`,W={__name:`page-form-wrapper`,setup(a){return(a,c)=>{let f=n(`link-tag`),p=n(`code-block`),m=n(`component-prop`),h=n(`component-props`),_=n(`component-slot`),y=n(`component-slots`),W=n(`component-event`),G=n(`component-events`),K=n(`component-provide`),q=n(`component-provides`),J=n(`component-method`),Y=n(`component-methods`),X=n(`component-styling-hook`),Z=n(`component-styling-hooks`),Q=n(`component-playgrounds`),$=n(`component-page`);return r(),o($,null,{title:i(()=>[...c[0]||=[l(`Form wrapper`,-1)]]),introduction:i(()=>[c[4]||=u(`p`,null,[u(`code`,null,`form-wrapper`),l(` is intended as a complete form, wrapped around individual fields. The wrapper automatically adds actions, owns form-level validation, and generates an error summary to maximise the accessibility of the form. `)],-1),u(`p`,null,[c[2]||=l(` We recommend a `,-1),s(f,e({href:`https://adamsilver.io/blog/how-to-highlight-required-and-optional-form-fields/`},{external:!0}),{default:i(()=>[...c[1]||=[l(` required by default, marked if optional technique `,-1)]]),_:1},16),c[3]||=l(` for form fields, meaning that optional fields should be marked as such. `,-1)]),c[5]||=u(`p`,null,[u(`code`,null,`form-wrapper`),l(` automatically includes `),u(`code`,null,`form-layout`),l(` around its `),u(`code`,null,`default`),l(` content. `)],-1),c[6]||=u(`p`,null,[l(` Internally, `),u(`code`,null,`form-wrapper`),l(` uses `),u(`code`,null,`useForm`),l(` to register child fields, run validation, build the error summary, and manage the submit lifecycle. Custom wrappers use the same composable and provide the same `),u(`code`,null,`form-wrapper`),l(` injection when they need `),u(`code`,null,`form-field`),l(` children to work. `)],-1)]),default:i(()=>[s(h,null,{default:i(()=>[s(m,{id:`prop-field-errors`},{name:i(()=>[...c[7]||=[l(`fieldErrors`,-1)]]),type:i(()=>[...c[8]||=[l(`Object`,-1)]]),"default-value":i(()=>[...c[9]||=[l(`{}`,-1)]]),default:i(()=>[c[10]||=u(`p`,null,[l(` Field-level errors managed by the parent, usually from an API response. Keys should match registered `),u(`code`,null,`form-field`),l(` names. Values can be either a single message or a list of messages. `)],-1),c[11]||=u(`p`,null,` These errors are shown in the error summary and passed to the relevant field so they use the same error display as validation messages. They are controlled by the parent and are not cleared automatically when field values change. `,-1),s(p,t(d({code:S})),null,16)]),_:1}),s(m,{id:`prop-submit-errors-callback`},{name:i(()=>[...c[12]||=[l(`submitErrorsCallback`,-1)]]),type:i(()=>[...c[13]||=[l(`Function`,-1)]]),"default-value":i(()=>[...c[14]||=[l(`null`,-1)]]),default:i(()=>[c[15]||=u(`p`,null,` An optional callback that maps a rejected submit Promise into an errors object. The callback only runs when the submit handler returns a rejecting Promise. If the handler catches the error itself, the callback will not run. `,-1),c[16]||=u(`p`,null,[l(` Keys matching registered `),u(`code`,null,`form-field`),l(` names are shown in the error summary and passed to the field, exactly like `),u(`code`,null,`fieldErrors`),l(` . Keys that don't match a registered field are treated as general submit errors and rendered near the submit button using the `),u(`code`,null,`submit-errors`),l(` slot. Return an empty value for errors the form should not handle. `)],-1)]),_:1}),s(m,{id:`prop-layout-classes`},{name:i(()=>[...c[17]||=[l(`layoutClasses`,-1)]]),type:i(()=>[...c[18]||=[l(`String`,-1)]]),"default-value":i(()=>[...c[19]||=[l(`""`,-1)]]),default:i(()=>[c[20]||=u(`p`,null,[l(` Additional classes passed to the inner `),u(`code`,null,`form-layout`),l(` . `)],-1)]),_:1}),s(m,{id:`prop-rules`},{name:i(()=>[...c[21]||=[l(`rules`,-1)]]),type:i(()=>[...c[22]||=[l(`Object`,-1)]]),"default-value":i(()=>[...c[23]||=[l(`{}`,-1)]]),default:i(()=>[c[24]||=u(`p`,null,[l(` Form-level validation rules, keyed by field name. Each value is an array of rules checked against the full form data on submit, for fields that are mounted. Keep rules that compare fields here. Use `),u(`code`,null,`fields[name].rules`),l(` when the rule belongs with the field's other settings. When both sources name a mounted field, the rules prop's rules run first. `)],-1),s(p,t(d({code:k})),null,16),c[25]||=u(`p`,null,[l(` Each entry in a field's rules array can be either an object `),u(`code`,null,`{ rule, message?, ...ruleOptions }`),l(` or a function `),u(`code`,null,`(value, formData)`),l(` (see Function shorthand below). Available rules include: `)],-1),c[26]||=u(`h4`,{id:`rule-required`},`required`,-1),c[27]||=u(`p`,null,[l(` Requires a value to be set. Adds the `),u(`code`,null,`required`),l(` attribute to the field automatically. `),u(`code`,null,`false`),l(` counts as a value, so an unticked checkbox passes; use `),u(`code`,null,`accepted`),l(` when a checkbox must be ticked. `),u(`code`,null,`required_if`),l(` treats `),u(`code`,null,`false`),l(` the same way. `)],-1),s(p,t(d({code:j})),null,16),c[28]||=u(`h4`,{id:`rule-accepted`},`accepted`,-1),c[29]||=u(`p`,null,[l(` Requires a checkbox to be ticked. Adds the `),u(`code`,null,`required`),l(` attribute to the field automatically. Only `),u(`code`,null,`true`),l(` passes, so an unticked or missing checkbox fails validation. `)],-1),s(p,t(d({code:M})),null,16),c[30]||=u(`h4`,{id:`rule-email`},`email`,-1),c[31]||=u(`p`,null,[l(` Perform a minimal check to see if the value contains an `),u(`code`,null,`@`),l(` symbol. More complex verification isn't really necessary, and the only true way to test an email address is through verification. `)],-1),s(p,t(d({code:N})),null,16),c[32]||=u(`h4`,{id:`rule-size`},`size`,-1),c[33]||=u(`p`,null,[l(` Ensure that the provided value has at least size `),u(`code`,null,`size`),l(` . For strings, the number of characters is used, for arrays, the length of the array, for objects, the number of properties, for numbers, the number itself is used, and for numeric strings the integer value of the string is used. `)],-1),s(p,t(d({code:P})),null,16),c[34]||=u(`h4`,{id:`rule-min`},`min`,-1),c[35]||=u(`p`,null,[l(` Ensure that the provided value has at least size `),u(`code`,null,`min`),l(` . Values are evaluated as in the `),u(`code`,null,`size`),l(` rule. `)],-1),s(p,t(d({code:F})),null,16),c[36]||=u(`h4`,{id:`rule-max`},`max`,-1),c[37]||=u(`p`,null,[l(` Ensure that the provided value has at most size `),u(`code`,null,`max`),l(` . Values are evaluated as in the `),u(`code`,null,`size`),l(` rule. `)],-1),s(p,t(d({code:I})),null,16),c[38]||=u(`h4`,{id:`rule-between`},`between`,-1),c[39]||=u(`p`,null,[l(` Ensure that the provided value has between `),u(`code`,null,`min`),l(` and `),u(`code`,null,`max`),l(` size. Values are evaluated as in the `),u(`code`,null,`size`),l(` rule. `)],-1),s(p,t(d({code:L})),null,16),c[40]||=u(`h4`,{id:`rule-in`},`in`,-1),c[41]||=u(`p`,null,[l(` Ensure that the given value is included within `),u(`code`,null,`options`),l(` . `)],-1),s(p,t(d({code:R})),null,16),c[42]||=u(`h4`,{id:`rule-not-in`},`not_in`,-1),c[43]||=u(`p`,null,[l(` Ensure that the given value is not included within `),u(`code`,null,`options`),l(` . `)],-1),s(p,t(d({code:z})),null,16),c[44]||=u(`h4`,{id:`rule-regexp`},`regexp`,-1),c[45]||=u(`p`,null,[l(` Ensure that the provided value matches `),u(`code`,null,`regexp`),l(` . `)],-1),s(p,t(d({code:B})),null,16),c[46]||=u(`h4`,{id:`rule-same`},`same / different`,-1),c[47]||=u(`p`,null,[l(` Compare the value against another field's value. `),u(`code`,null,`same`),l(` requires them to match; `),u(`code`,null,`different`),l(` requires them to differ. `)],-1),s(p,t(d({code:V})),null,16),c[48]||=u(`h4`,{id:`rule-custom`},`custom`,-1),c[49]||=u(`p`,null,[l(` The escape hatch for any constraint the declarative rules can't express, including cross-field validation. `),u(`code`,null,`validate`),l(` receives the field's own value and the complete form data. `)],-1),s(p,t(d({code:H})),null,16),c[50]||=u(`h4`,{id:`rule-function`},`Function shorthand`,-1),c[51]||=u(`p`,null,[l(` A rule entry can also be a function `),u(`code`,null,`(value, formData)`),l(` instead of an object. The return value determines the outcome: `)],-1),c[52]||=u(`ul`,null,[u(`li`,null,[u(`code`,null,`true`),l(` or any truthy non-string: valid. `)]),u(`li`,null,`A non-empty string: invalid; the string is used as the error message.`),u(`li`,null,`A non-empty array of strings: invalid; each string becomes an error message.`)],-1),s(p,t(d({code:U})),null,16),c[53]||=u(`p`,null,` Form-level errors map to the named field, so they display beside the field and appear in the error summary; the error summary link still focuses the correct field. Within a field, errors follow the order of its rules array. Rules re-run on every submit, so resolved errors clear automatically. `,-1)]),_:1}),s(m,{id:`prop-schema`},{name:i(()=>[...c[54]||=[l(`schema`,-1)]]),type:i(()=>[...c[55]||=[l(`Object`,-1)]]),"default-value":i(()=>[...c[56]||=[l(`null`,-1)]]),default:i(()=>[c[57]||=u(`p`,null,[l(` A whole-object Standard Schema (e.g. Zod, Valibot), validated against the full form data in addition to `),u(`code`,null,`rules`),l(` . Both run together and merge into a single per-field result: schema errors first, then `),u(`code`,null,`rules`),l(` errors, with identical messages deduplicated. A field is invalid if either source reports an issue. `)],-1),s(p,t(d({code:A})),null,16),c[58]||=u(`p`,null,[l(` Each schema issue's `),u(`code`,null,`path[0]`),l(` maps it to its field; deeper nested paths aren't currently mapped. A whole-object schema can't express cross-field constraints ( `),u(`code`,null,`same`),l(` , `),u(`code`,null,`required_if`),l(` , `),u(`code`,null,`different`),l(` , `),u(`code`,null,`custom`),l(` ), so `),u(`code`,null,`rules`),l(` remains available alongside it for those cases. `)],-1)]),_:1}),s(m,{id:`prop-readonly`},{name:i(()=>[...c[59]||=[l(`readonly`,-1)]]),type:i(()=>[...c[60]||=[l(`Boolean`,-1)]]),"default-value":i(()=>[...c[61]||=[l(`false`,-1)]]),default:i(()=>[c[62]||=u(`p`,null,[l(` When `),u(`code`,null,`true`),l(` , all child `),u(`code`,null,`form-field`),l(` components become readonly. The `),u(`code`,null,`readonly`),l(` attribute is passed through to each field's underlying control. Use for review-mode or read-only forms where the user should not edit values. `)],-1),s(p,t(d({code:C})),null,16)]),_:1}),s(m,{id:`prop-compact`},{name:i(()=>[...c[63]||=[l(`compact`,-1)]]),type:i(()=>[...c[64]||=[l(`Boolean`,-1)]]),"default-value":i(()=>[...c[65]||=[l(`false`,-1)]]),default:i(()=>[c[66]||=u(`p`,null,[l(` When `),u(`code`,null,`true`),l(` , reduces vertical spacing in the form. The change cascades automatically to `),u(`code`,null,`form-layout`),l(` and `),u(`code`,null,`form-fieldset`),l(` . `)],-1),s(p,t(d({code:w})),null,16)]),_:1}),s(m,{id:`prop-fields`},{name:i(()=>[...c[67]||=[l(`fields`,-1)]]),type:i(()=>[...c[68]||=[l(`Object`,-1)]]),"default-value":i(()=>[...c[69]||=[l(`{}`,-1)]]),default:i(()=>[c[70]||=u(`p`,null,[l(` Settings keyed by field name. Each entry can hold any prop, attribute, or event listener accepted by its `),u(`code`,null,`form-field`),l(` tag. Every field still needs a tag. The form keeps `),u(`code`,null,`rules`),l(` , `),u(`code`,null,`default`),l(` , and `),u(`code`,null,`valueType`),l(` for itself. It also keeps `),u(`code`,null,`name`),l(` , `),u(`code`,null,`modelValue`),l(` , and `),u(`code`,null,`onUpdate:modelValue`),l(` so an entry cannot change the field's identity or model. `)],-1),c[71]||=u(`p`,null,[l(` A setting written on the tag wins over the same setting in its entry. A missing or `),u(`code`,null,`undefined`),l(` tag setting leaves the entry in effect, even when the prop has a default. Plain objects such as `),u(`code`,null,`inputAttributes`),l(` merge by key, with the tag's keys winning. Arrays such as `),u(`code`,null,`options`),l(` , event listeners, and other values are replaced. Entry values may be plain values, refs, or computed values and update the field when they change. The exceptions are `),u(`code`,null,`id`),l(` , `),u(`code`,null,`labelKey`),l(` , and `),u(`code`,null,`valueKey`),l(` , which are read once when the field is created. `)],-1),c[72]||=u(`p`,null,` Share settings across entries, then override individual keys on a field's tag. Here, the end time uses 30-minute steps instead of 15-minute steps. `,-1),s(p,t(d({code:T})),null,16),c[73]||=u(`p`,null,[l(` Use `),u(`code`,null,`valueType`),l(` to convert initial and submitted values: `)],-1),c[74]||=u(`ul`,null,[u(`li`,null,[u(`code`,null,`nullable-number`),l(` : an empty value becomes null; other values become numbers, or null when they are not numeric. `)]),u(`li`,null,[u(`code`,null,`nullable-string`),l(` : an empty string becomes null; other values stay as supplied. `)]),u(`li`,null,[u(`code`,null,`epoch-milliseconds`),l(` : a date stored as a whole number of milliseconds since the epoch. `)]),u(`li`,null,[u(`code`,null,`epoch-seconds`),l(` : a date stored as a whole number of seconds since the epoch. `)]),u(`li`,null,[u(`code`,null,`iso-date`),l(` : a date stored as a `),u(`code`,null,`YYYY-MM-DD`),l(` string. `)])],-1),c[75]||=u(`p`,null,[l(` The three date types turn a stored date into day, month and year parts for `),u(`code`,null,`form-date`),l(` . Missing or invalid dates start with empty parts. Empty, incomplete or invalid parts submit as `),u(`code`,null,`null`),l(` . An unchanged date submits its original stored value, including any time of day. A changed date submits the new date: epoch values represent midnight in the date helpers' app-wide timezone, which defaults to Europe/London and can be changed with `),u(`code`,null,`configureDateHelpers`),l(` . `),u(`code`,null,`epoch-milliseconds`),l(` needs a whole number as its starting value; a numeric string leaves the field empty. `),u(`code`,null,`epoch-seconds`),l(` also accepts a numeric string. `)],-1),s(p,t(d({code:E})),null,16),c[76]||=u(`p`,null,[l(` Use `),u(`code`,null,`rules`),l(` for a plain, ref, or computed array of validation rules that applies while the field is mounted. A field hidden with `),u(`code`,null,`v-if`),l(` keeps its value but stops using these rules. If the `),u(`code`,null,`rules`),l(` prop also names the field, the rules prop's rules run first, followed by the mapped rules. `)],-1),c[77]||=u(`p`,null,[l(` Use `),u(`code`,null,`default`),l(` to give a field a starting value when its value is `),u(`code`,null,`undefined`),l(` or missing. An empty string or `),u(`code`,null,`null`),l(` stays as supplied. A default may be a plain value, ref, or computed value, and is read when the form's starting data is ready. Defaulted values count as unchanged when the form checks for unsaved changes, including when `),u(`code`,null,`initialData`),l(` arrives later or a new `),u(`code`,null,`recordId`),l(` reloads the form. When the form starts from `),u(`code`,null,`modelValue`),l(` and fills a default, it sends the completed value back once. For example, `),u(`code`,null,`{ age: { default: 18, valueType: 'nullable-number' } }`),l(` starts the age field at 18 unless a value was supplied. `)],-1)]),_:1}),s(m,{id:`prop-field-types`},{name:i(()=>[...c[78]||=[l(`fieldTypes`,-1)]]),type:i(()=>[...c[79]||=[l(`Object`,-1)]]),"default-value":i(()=>[...c[80]||=[l(`{}`,-1)]]),default:i(()=>[c[81]||=u(`p`,null,[l(` Deprecated. Use `),u(`code`,null,`fields[name].valueType`),l(` for new forms. A matching `),u(`code`,null,`valueType`),l(` takes precedence. `)],-1),c[82]||=u(`p`,null,[l(` Field type transformations applied to submitted form data, keyed by field name. Each value is one of `),u(`code`,null,`nullable-number`),l(` or `),u(`code`,null,`nullable-string`),l(` . `),u(`code`,null,`nullable-number`),l(` converts `),u(`code`,null,`""`),l(` / `),u(`code`,null,`null`),l(` / `),u(`code`,null,`undefined`),l(` to `),u(`code`,null,`null`),l(` , else `),u(`code`,null,`Number(value)`),l(` ( `),u(`code`,null,`NaN`),l(` → `),u(`code`,null,`null`),l(` ). `),u(`code`,null,`nullable-string`),l(` converts `),u(`code`,null,`""`),l(` to `),u(`code`,null,`null`),l(` , else keeps the value as-is. This coerces both the initial seed and submitted data, one declaration for both directions. `)],-1),s(p,t(d({code:D})),null,16)]),_:1}),s(m,{id:`prop-initial-data`},{name:i(()=>[...c[83]||=[l(`initialData`,-1)]]),type:i(()=>[...c[84]||=[l(`Object | Function`,-1)]]),"default-value":i(()=>[...c[85]||=[l(`null`,-1)]]),default:i(()=>[c[86]||=u(`p`,null,[l(` An object, ref, computed, or getter used to seed the form once it resolves truthy. When omitted, `),u(`code`,null,`modelValue`),l(` remains the source of any starting data. No `),u(`code`,null,`recordId`),l(` needed unless the form must later reseed for a different record. `)],-1),c[87]||=u(`p`,null,[l(` Rename fields inline, or with `),u(`code`,null,`mapFormData`),l(` for larger reshaping. `)],-1),s(p,t(d({code:O})),null,16)]),_:1}),s(m,{id:`prop-record-id`},{name:i(()=>[...c[88]||=[l(`recordId`,-1)]]),type:i(()=>[...c[89]||=[l(`String | Number`,-1)]]),"default-value":i(()=>[...c[90]||=[l(`null`,-1)]]),default:i(()=>[c[91]||=u(`p`,null,[l(` The stable identifier for the record that identifies the contents of this form. When the record ID changes to a new truthy value, a clean form waits for `),u(`code`,null,`initialData`),l(` to resolve and reseeds. A dirty form keeps its edits until they are saved or discarded. `)],-1),c[92]||=u(`p`,null,` Only needed when the same form later loads a different record. Pair it with a source that refetches when the id changes. `,-1)]),_:1})]),_:1}),s(y,null,{default:i(()=>[s(_,{id:`slot-pre-form`},{name:i(()=>[...c[93]||=[l(`pre-form`,-1)]]),default:i(()=>[c[94]||=u(`p`,null,[l(` Any elements to place before the form elements, and outside of the `),u(`code`,null,`form-layout`),l(` wrapper. For example, navigational items such as "Back to …" or "Forgot password". `)],-1)]),_:1}),s(_,{id:`slot-default`},{name:i(()=>[...c[95]||=[l(`default`,-1)]]),default:i(()=>[c[96]||=u(`p`,null,[l(` The `),u(`code`,null,`default`),l(` slot contains the content of the form itself, including any fields, layout elements, or information as necessary. `)],-1),c[97]||=u(`table`,null,[u(`thead`,null,[u(`tr`,null,[u(`th`,null,`Slot prop`),u(`th`,null,`Type`),u(`th`,null,`Description`)])]),u(`tbody`,null,[u(`tr`,null,[u(`td`,null,[u(`code`,null,`isSubmitting`)]),u(`td`,null,[u(`code`,null,`boolean`)]),u(`td`,null,`Whether a form submission is currently in progress.`)]),u(`tr`,null,[u(`td`,null,[u(`code`,null,`hasErrors`)]),u(`td`,null,[u(`code`,null,`boolean`)]),u(`td`,null,`Whether the form currently has validation errors.`)])])],-1)]),_:1}),s(_,{id:`slot-submit-button-label`},{name:i(()=>[...c[98]||=[l(`submit-button-label`,-1)]]),default:i(()=>[c[99]||=u(`p`,null,[l(` The label to use on the submit button. This should be representative of what is about to happen, such as "Create account" or "Update settings", not something generic, and as such `),u(`strong`,null,`no default label is provided`),l(` . `)],-1)]),_:1}),s(_,{id:`slot-secondary-actions`},{name:i(()=>[...c[100]||=[l(`secondary-actions`,-1)]]),default:i(()=>[c[101]||=u(`p`,null,` Additional actions to appear beside the submit button, such as "Save and exit" to come back to the form later. Any actions that relate to a particular field, such as "Add another", should appear with that field or group of fields, not in the actions of the form. `,-1)]),_:1}),s(_,{id:`slot-tertiary-actions`},{name:i(()=>[...c[102]||=[l(`tertiary-actions`,-1)]]),default:i(()=>[c[103]||=u(`p`,null,[l(` Additional actions to appear below the primary and secondary actions, such as "Cancel". Navigational actions, such as "Back to …" or "Forgot password" should appear above the form fields, such as in the `),u(`code`,null,`pre-form`),l(` slot. `)],-1)]),_:1}),s(_,{id:`slot-submit-errors`},{name:i(()=>[...c[104]||=[l(`submit-errors`,-1)]]),default:i(()=>[c[105]||=u(`p`,null,[l(` Overrides the default general error display near the form's actions. If not provided, a single error is rendered as a `),u(`code`,null,`<p>`),l(` and multiple errors as a `),u(`code`,null,`<ul>`),l(` . `)],-1),c[106]||=u(`table`,null,[u(`thead`,null,[u(`tr`,null,[u(`th`,null,`Slot prop`),u(`th`,null,`Type`),u(`th`,null,`Description`)])]),u(`tbody`,null,[u(`tr`,null,[u(`td`,null,[u(`code`,null,`errors`)]),u(`td`,null,[u(`code`,null,`string[]`)]),u(`td`,null,[l(` General errors produced by `),u(`code`,null,`submitErrorsCallback`),l(` whose keys don't match a registered field. `)])])])],-1)]),_:1}),s(_,{id:`slot-error-summary-title`},{name:i(()=>[...c[107]||=[l(`error-summary-title`,-1)]]),"default-value":i(()=>[...c[108]||=[l(`There is a problem`,-1)]]),default:i(()=>[c[109]||=u(`p`,null,`The title of the error summary that appears if any errors are found in the form.`,-1)]),_:1}),s(_,{id:`slot-actions-label`},{name:i(()=>[...c[110]||=[l(`actions-label`,-1)]]),default:i(()=>[c[111]||=u(`p`,null,` An optional visually hidden label for the action group, used by screen readers to identify the group's purpose. `,-1),c[112]||=u(`p`,null,` Provide a label when the form has multiple action groups that need to be distinguished (e.g. primary actions and a "danger zone"), or when actions appear far from the form fields. `,-1)]),_:1})]),_:1}),s(G,null,{default:i(()=>[s(W,{id:`event-submit`},{name:i(()=>[...c[113]||=[l(`submit`,-1)]]),default:i(()=>[c[114]||=u(`p`,null,[l(` Fired when the user submits the form and validation succeeds, containing submit-ready values. By submit-ready, we mean that the returned data only contains currently registered fields. When a field is unregistered, its value remains in `),u(`code`,null,`v-model`),l(` , but is excluded from submit unless a field with the same name is registered again. `)],-1)]),_:1}),s(W,{id:`event-v-model`},{name:i(()=>[...c[115]||=[l(`v-model`,-1)]]),default:i(()=>[c[116]||=u(`p`,null,[l(` The current value of the included form fields, in a flat object, keyed by the `),u(`code`,null,`name`),l(` value for each field. Values remain available here after a field is unregistered, even though they are excluded from submit payloads until a field with the same name is registered again. `)],-1)]),_:1})]),_:1}),s(q,null,{introduction:i(()=>[...c[117]||=[u(`p`,null,[l(` Methods and data are provided by `),u(`code`,null,`form-wrapper`),l(` under the `),u(`code`,null,`form-wrapper`),l(` namespace to allow a field to communicate and update its value. `)],-1)]]),default:i(()=>[s(K,{id:`provide-register-field`},{name:i(()=>[...c[118]||=[u(`code`,null,`registerField(field)`,-1)]]),default:i(()=>[c[119]||=u(`p`,null,`Add a field to a form's field list.`,-1),c[120]||=u(`table`,null,[u(`thead`,null,[u(`tr`,null,[u(`th`,null,`Parameter`),u(`th`,null,`Type`),u(`th`,null,`Description`)])]),u(`tbody`,null,[u(`tr`,null,[u(`td`,null,[u(`code`,null,`field.name`)]),u(`td`,null,[u(`code`,null,`string`)]),u(`td`,null,`Name of the field to register.`)]),u(`tr`,null,[u(`td`,null,[u(`code`,null,`field.id`)]),u(`td`,null,[u(`code`,null,`string`)]),u(`td`,null,`The ID of the field, helpful for linking errors to fields.`)]),u(`tr`,null,[u(`td`,null,[u(`code`,null,`field.triggerFocus`)]),u(`td`,null,[u(`code`,null,`function`)]),u(`td`,null,`Method to focus on this field, used by the error summary.`)])])],-1)]),_:1}),s(K,{id:`provide-unregister-field`},{name:i(()=>[...c[121]||=[u(`code`,null,`unregisterField(fieldName)`,-1)]]),default:i(()=>[c[122]||=u(`p`,null,[l(` Remove a field from a form's list of fields. This does not remove its value or parent-owned errors. Its value remains in `),u(`code`,null,`v-model`),l(` , but is excluded from submit payloads until a field with the same name is registered again. Error-summary links and focus-on-error only target currently registered fields, so conditionally removed fields are not targeted. `)],-1),c[123]||=u(`table`,null,[u(`thead`,null,[u(`tr`,null,[u(`th`,null,`Parameter`),u(`th`,null,`Type`),u(`th`,null,`Description`)])]),u(`tbody`,null,[u(`tr`,null,[u(`td`,null,[u(`code`,null,`fieldName`)]),u(`td`,null,[u(`code`,null,`string`)]),u(`td`,null,`The name of the field to unregister.`)])])],-1)]),_:1}),s(K,{id:`provide-update-field-value`},{name:i(()=>[...c[124]||=[u(`code`,null,`updateFieldValue(name, value)`,-1)]]),default:i(()=>[c[125]||=u(`p`,null,`Allow a field to update its value in the form.`,-1),c[126]||=u(`table`,null,[u(`thead`,null,[u(`tr`,null,[u(`th`,null,`Parameter`),u(`th`,null,`Type`),u(`th`,null,`Description`)])]),u(`tbody`,null,[u(`tr`,null,[u(`td`,null,[u(`code`,null,`name`)]),u(`td`,null,[u(`code`,null,`string`)]),u(`td`,null,`The name of the field to update.`)]),u(`tr`,null,[u(`td`,null,[u(`code`,null,`value`)]),u(`td`,null,[u(`code`,null,`unknown`)]),u(`td`,null,`The value to set.`)])])],-1)]),_:1}),s(K,{id:`provide-is-readonly`},{name:i(()=>[...c[127]||=[u(`code`,null,`isReadonly`,-1)]]),default:i(()=>[c[128]||=u(`p`,null,[l(` A reactive boolean that reflects the `),u(`code`,null,`readonly`),l(` prop. Used by `),u(`code`,null,`form-field`),l(` to cascade readonly state to underlying controls. Not intended for direct consumer use. `)],-1)]),_:1}),s(K,{id:`provide-is-compact`},{name:i(()=>[...c[129]||=[u(`code`,null,`isCompact`,-1)]]),default:i(()=>[c[130]||=u(`p`,null,[l(` A reactive boolean that reflects the `),u(`code`,null,`compact`),l(` prop. Consumed by `),u(`code`,null,`form-layout`),l(` and `),u(`code`,null,`form-fieldset`),l(` to reduce vertical spacing. Not intended for direct consumer use. `)],-1)]),_:1})]),_:1}),s(Y,null,{default:i(()=>[s(J,{id:`method-use-form`},{name:i(()=>[...c[131]||=[u(`code`,null,`useForm`,-1)]]),default:i(()=>[c[132]||=u(`p`,null,[u(`code`,null,`useForm`),l(` is the composable behind `),u(`code`,null,`form-wrapper`),l(` . A custom wrapper calls it to provide the same `),u(`code`,null,`form-wrapper`),l(` injection that `),u(`code`,null,`form-field`),l(` uses. `)],-1),s(p,t(d({code:x})),null,16)]),_:1}),s(J,{id:`method-reset-submit-button`},{name:i(()=>[...c[133]||=[u(`code`,null,`resetSubmitButton`,-1)]]),default:i(()=>[c[134]||=u(`p`,null,[l(` Resets the submit button's loading state. Call this after your `),u(`code`,null,`@submit`),l(` handler completes if it does not return a Promise, for example when the async work is deferred or the result comes back via a separate channel. `)],-1)]),_:1}),s(J,{id:`expose-is-submitting`},{name:i(()=>[...c[135]||=[u(`code`,null,`isSubmitting`,-1)]]),default:i(()=>[c[136]||=u(`p`,null,[l(` A reactive boolean reflecting whether a form submission is currently in progress. Accessible via a `),u(`code`,null,`ref`),l(` on the component. `)],-1)]),_:1})]),_:1}),s(Z,null,{default:i(()=>[s(X,{id:`hook-data-component`},{attribute:i(()=>[...c[137]||=[l(`data-component="form-wrapper"`,-1)]]),default:i(()=>[c[138]||=u(`p`,null,`Present on the root element. Use to scope styles to this component.`,-1)]),_:1})]),_:1}),s(Q,null,{default:i(()=>[s(g),s(v),s(b)]),_:1})]),_:1})}}};export{W as default};