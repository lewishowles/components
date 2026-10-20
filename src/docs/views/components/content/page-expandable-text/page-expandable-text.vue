<template>
	<component-page>
		<template #title>expandable-text</template>

		<template #introduction>
			<p>
				<code>expandable-text</code>
				[describe what this component is for].
			</p>
		</template>

		<component-props>
			<component-prop id="prop-example">
				<template #name>example</template>

				<template #type>String</template>

				<template #default-value>null</template>

				<p>[Describe what this prop controls.]</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-default">
				<template #name>default</template>

				<p>The default slot contains [describe the default content].</p>
			</component-slot>
		</component-slots>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="expandable-text"</template>

				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-expandable-text />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Provides the documentation page for expandable-text.
 */
import PlaygroundExpandableText from "./fragments/playground-expandable-text.vue";
</script>
