<template>
	<component-page>
		<template #title>Form select</template>

		<template #introduction>
			<p>
				<code>form-select</code>
				is an extension of the standard
				<code>select</code>
				tag, with a consistent design and baked-in accessibility features.
			</p>
		</template>

		<component-props>
			<component-prop id="prop-options">
				<template #name>options</template>

				<template #type>Array</template>

				<template #default-value>[]</template>

				<p>The options for this select can be provided in a number of formats for ease.</p>

				<ul>
					<li>
						An array of strings
						<code>[&quot;option1&quot;, &quot;option2&quot;, &quot;option3&quot;]</code>
						, in which case both the label and value are the same.
					</li>
					<li>
						An array of numbers
						<code>[1, 2, 3]</code>
						, in which case both the label and value are the same.
					</li>
					<li>
						An array of objects
						<code>[{ label: &quot;Label&quot;, value: &quot;value&quot; }]</code>
						where labels and values are explicitly defined.
					</li>
					<li>
						An array of objects combined with the
						<code>labelKey</code>
						and
						<code>valueKey</code>
						properties.
					</li>
					<li>
						An object
						<code>{ value: &quot;label&quot; }</code>
						where each key is the value of an option, and each value is the label.
					</li>
				</ul>
			</component-prop>

			<component-prop id="prop-label-key">
				<template #name>labelKey</template>

				<template #type>String</template>

				<template #default-value>label</template>

				The key needed to find each option's label within its object. If an individual option is a
				string or number, this is ignored.
			</component-prop>

			<component-prop id="prop-value-key">
				<template #name>valueKey</template>

				<template #type>String</template>

				<template #default-value>value</template>

				The key needed to find each option's value within its object. If an individual option is a
				string or number, this is ignored.
			</component-prop>

			<component-prop id="prop-allow-empty">
				<template #name>allowEmpty</template>

				<template #type>Boolean</template>

				<template #default-value>true</template>

				<p>
					Whether to allow an empty option, the label of which can be provided via the
					<code>empty-option-label</code>
					slot.
				</p>
			</component-prop>

			<component-prop id="prop-id">
				<template #name>id</template>

				<template #type>String</template>

				<template #default-value>null</template>

				<p>
					Any ID to apply to this field. If an ID is not provided, one will be generated at random.
					Note that when providing an ID, please make sure that it is unique to avoid any unforeseen
					issues.
				</p>
			</component-prop>

			<component-prop id="prop-input-attributes">
				<template #name>inputAttributes</template>

				<template #type>String</template>

				<template #default-value>null</template>

				<p>
					Any additional attributes to pass to the field itself, such as
					<code>required</code>
					.
				</p>
			</component-prop>

			<component-prop id="prop-display-label">
				<template #name>displayLabel</template>

				<template #type>Boolean</template>

				<template #default-value>true</template>

				<p>
					Whether to display the field label. When false, the label remains available to screen
					readers but is visually hidden.
				</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-default">
				<template #name>default</template>

				<p>The default slot contains the label of the field.</p>
				<p>
					<em>
						Note that a label is always required, even if a label is not shown to the user, as it
						will be critical for screen readers. This component will show an error if no label is
						provided.
					</em>
				</p>
			</component-slot>

			<component-slot id="slot-optional-indicator">
				<template #name>optional-indicator</template>

				<p>
					Content shown after the label text when the field is not required. Defaults to
					<code>(optional)</code>
					.
				</p>
			</component-slot>

			<component-slot id="slot-introduction">
				<template #name>introduction</template>

				<p>
					Any additional text to introduce this input, which appears between the label and the
					input.
				</p>
			</component-slot>

			<component-slot id="slot-error">
				<template #name>error</template>

				<p>Any error text to display below the field.</p>
			</component-slot>

			<component-slot id="slot-help">
				<template #name>help</template>

				<p>Any help text to display below the field.</p>
			</component-slot>
		</component-slots>

		<component-events>
			<component-event id="event-v-model">
				<template #name>v-model</template>

				<p>
					The current string or number value of the select will be available via
					<code>v-model</code>
					.
				</p>
			</component-event>
		</component-events>

		<component-methods>
			<component-method id="method-trigger-focus">
				<template #name>
					<code>triggerFocus</code>
				</template>

				<p>Focus this select.</p>
			</component-method>
		</component-methods>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="form-select"</template>
				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-invalid">
				<template #attribute>data-invalid</template>
				<p>Present on the root element when the field has an error.</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-form-select />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents select options and model values.
 */
import PlaygroundFormSelect from "./fragments/playground-form-select.vue";
</script>
