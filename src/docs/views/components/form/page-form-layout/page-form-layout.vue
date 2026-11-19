<template>
	<component-page>
		<template #title>Form layout</template>

		<template #introduction>
			<p>
				<code>form-layout</code>
				is a functional component that adds consistent spacing between elements in a form.
			</p>
			<p>
				A
				<code>form-fieldset</code>
				placed directly inside the layout gets twice the usual space from the items before and after
				it, so its fields read as one group. That extra space keeps its default size if you override
				the layout's gap with your own class.
			</p>
		</template>

		<component-slots>
			<component-slot id="slot-default">
				<template #name>default</template>

				<p>The default slot contains the content to wrap.</p>
			</component-slot>
		</component-slots>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="form-layout"</template>
				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-form-layout />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents form field layout and responsive composition.
 */
import PlaygroundFormLayout from "./fragments/playground-form-layout.vue";
</script>
