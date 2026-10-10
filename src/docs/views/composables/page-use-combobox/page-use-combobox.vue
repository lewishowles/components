<template>
	<component-page>
		<template #title>useCombobox</template>

		<template #introduction>
			<p>
				<code>useCombobox</code>
				provides the groundwork for implementing a combobox interaction pattern, including ARIA
				attribute management and keyboard handling.
			</p>

			<p>
				It owns the state and behaviour only; you provide the markup. Spread the returned attribute
				objects onto your input, listbox, and option elements, pass the ordered list of option IDs
				as
				<code>options</code>
				, and forward keydown events to
				<code>handleKeydown</code>
				.
			</p>
		</template>

		<component-parameters>
			<component-parameter id="parameter-options">
				<template #name>options</template>

				<template #type>array | ref | getter</template>

				<p>
					The ordered list of option IDs the user can navigate, as a plain array, a ref, or a
					getter. Navigation follows this order, and the active option is cleared automatically when
					it leaves the list.
				</p>
			</component-parameter>

			<component-parameter id="parameter-listbox-id">
				<template #name>listboxId</template>

				<template #type>string</template>

				<template #default-value>auto-generated</template>

				<p>
					The ID used to link the input's
					<code>aria-controls</code>
					to the listbox's
					<code>id</code>
					. A unique ID is generated automatically if one is not provided.
				</p>
			</component-parameter>

			<component-parameter id="parameter-on-select">
				<template #name>onSelect</template>

				<template #type>function</template>

				<p>
					Called with the selected option's ID when an option is chosen, either by clicking or by
					pressing
					<code>Enter</code>
					on the highlighted option.
				</p>
			</component-parameter>
		</component-parameters>

		<component-returns>
			<component-return id="return-is-open">
				<template #name>isOpen</template>

				<template #type>Ref&lt;boolean&gt;</template>

				<p>Whether the listbox popup is currently open.</p>
			</component-return>

			<component-return id="return-active-id">
				<template #name>activeId</template>

				<template #type>Ref&lt;string | null&gt;</template>

				<p>
					The ID of the currently highlighted option, or
					<code>null</code>
					when none is highlighted. Drives
					<code>aria-activedescendant</code>
					and each option's
					<code>aria-selected</code>
					.
				</p>
			</component-return>

			<component-return id="return-input-attributes">
				<template #name>inputAttributes</template>

				<template #type>ComputedRef&lt;object&gt;</template>

				<p>
					ARIA attributes to spread onto the input element:
					<code>role="combobox"</code>
					,
					<code>aria-autocomplete</code>
					,
					<code>aria-controls</code>
					,
					<code>aria-expanded</code>
					, and
					<code>aria-activedescendant</code>
					.
				</p>
			</component-return>

			<component-return id="return-listbox-attributes">
				<template #name>listboxAttributes</template>

				<template #type>ComputedRef&lt;object&gt;</template>

				<p>
					ARIA attributes to spread onto the listbox element:
					<code>role="listbox"</code>
					and the shared
					<code>id</code>
					.
				</p>
			</component-return>
		</component-returns>

		<component-methods>
			<component-method id="method-open">
				<template #name>
					<code>open()</code>
				</template>

				<p>Open the listbox popup.</p>
			</component-method>

			<component-method id="method-close">
				<template #name>
					<code>close()</code>
				</template>

				<p>Close the listbox popup and clear the active highlight.</p>
			</component-method>

			<component-method id="method-select-option">
				<template #name>
					<code>selectOption(id?)</code>
				</template>

				<p>
					Select an individual option, which in turn calls
					<code>onSelect</code>
					and closes the popup. Selects the currently highlighted option when no ID is provided.
				</p>
			</component-method>

			<component-method id="method-get-option-attributes">
				<template #name>
					<code>getOptionAttributes(id)</code>
				</template>

				<p>
					Use on individual options. Returns a computed object of ARIA attributes for an individual
					option:
					<code>role="option"</code>
					, its
					<code>id</code>
					, and
					<code>aria-selected</code>
					.
				</p>
			</component-method>

			<component-method id="method-handle-keydown">
				<template #name>
					<code>handleKeydown(event)</code>
				</template>

				<p>
					Attach to the input to handle keydown events, implementing the combobox keyboard
					functionality: arrow keys open and navigate the list,
					<code>Enter</code>
					selects,
					<code>Escape</code>
					closes, and cursor keys return to text editing.
				</p>
			</component-method>
		</component-methods>

		<component-tab v-bind="{ id: 'tab-examples', icon: 'icon-code' }">
			<template #title>Examples</template>

			<code-block :code="comboboxExample" />
		</component-tab>
	</component-page>
</template>

<script setup>
/**
 * Shows how to build a combobox with the public composable.
 */

// The example connecting combobox state to its controls.
const comboboxExample = `<template>
	<input
		v-model="search"
		v-bind="inputAttributes"
		autocomplete="off"
		@focus="open"
		@input="open"
		@keydown="handleKeydown"
	/>

	<ul v-if="isOpen" v-bind="listboxAttributes" class="bg-white">
		<li
			v-for="option in filteredOptions"
			:key="option.id"
			v-bind="getOptionAttributes(option.id).value"
			:class="{ active: activeId === option.id }"
			@click="selectOption(option.id)"
		>
			{{ option.label }}
		</li>
	</ul>
</template>

<script setup>
import { computed, ref } from "vue";
import { useCombobox } from "@lewishowles/components/composables";

const options = [
	{ id: "owner-lewis", label: "Lewis Howles" },
	{ id: "owner-maya", label: "Maya Patel" },
	{ id: "owner-sam", label: "Sam Taylor" },
];

const search = ref("");
const filteredOptions = computed(() =>
	options.filter((option) => option.label.toLowerCase().includes(search.value.toLowerCase())),
);
const optionIds = computed(() => filteredOptions.value.map((option) => option.id));

const {
	activeId,
	getOptionAttributes,
	handleKeydown,
	inputAttributes,
	isOpen,
	listboxAttributes,
	open,
	selectOption,
} = useCombobox({
	options: optionIds,
	listboxId: "owner-listbox",
	onSelect: (id) => {
		search.value = options.find((option) => option.id === id)?.label ?? "";
	},
});
\x3c/script>`;
</script>
