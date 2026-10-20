<template>
	<component-page>
		<template #title>Expandable text</template>

		<template #introduction>
			<p>
				<code>expandable-text</code>
				shows a preview of long plain text with a button to reveal the full text and collapse it
				again. Short or empty text appears unchanged, without a button.
			</p>

			<p>
				The preview aims to end at a whole word within the character limit. If the first word is
				longer than the limit, the preview ends at the limit without cutting a visible character in
				half. A trailing hyphenated fragment, opening bracket or opening quote is removed when
				earlier text remains. Expanding the preview shows the exact value of
				<code>text</code>
				.
			</p>
		</template>

		<component-props>
			<component-prop id="prop-text">
				<template #name>text</template>

				<template #type>String</template>

				<template #default-value>""</template>

				<p>The plain text to display. The component has no default slot, so pass the text here.</p>
			</component-prop>

			<component-prop id="prop-max-length">
				<template #name>maxLength</template>

				<template #type>Number</template>

				<template #default-value>160</template>

				<p>
					The target number of visible characters in the collapsed preview. Must be a positive
					integer.
				</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-show-more-label">
				<template #name>show-more-label</template>

				<p>Replaces the Show more button label while the text is collapsed.</p>
			</component-slot>

			<component-slot id="slot-show-less-label">
				<template #name>show-less-label</template>

				<p>Replaces the Show less button label while the full text is visible.</p>
			</component-slot>
		</component-slots>

		<component-keyboard-interaction>
			<table>
				<thead>
					<tr>
						<th>Key</th>
						<th>Action</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td><code>Enter</code></td>
						<td>Expand or collapse the text when the button has focus.</td>
					</tr>
					<tr>
						<td><code>Space</code></td>
						<td>Expand or collapse the text when the button has focus.</td>
					</tr>
				</tbody>
			</table>
			<p>
				Screen readers announce whether the text is expanded, and read only the text that is
				currently shown.
			</p>
		</component-keyboard-interaction>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="expandable-text"</template>

				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-text">
				<template #attribute>data-part="text"</template>

				<p>The currently visible text.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-toggle">
				<template #attribute>data-part="toggle"</template>

				<p>The link-styled button that expands or collapses the text.</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-expandable-text />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents expandable-text, which previews long plain text and lets readers
 * expand the rest.
 */
import PlaygroundExpandableText from "./fragments/playground-expandable-text.vue";
</script>
