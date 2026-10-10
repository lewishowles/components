<template>
	<component-page>
		<template #title>Modal dialog</template>

		<template #introduction>
			<p>
				The
				<code>modal-dialog</code>
				component provides a base modal dialog. When opened, the user's focus is moved to the
				dialog, and the rest of the page is made inert. Until the
				<code>lg</code>
				breakpoint, a
				<code>modal-dialog</code>
				is shown as a sheet.
			</p>

			<p>Dialogs should be used sparingly, ideally for confirmation actions.</p>

			<p>
				A dialog needs an accessible name. Use the
				<code>title</code>
				slot for a visible title, or pass
				<code>aria-label</code>
				when no visible title is needed. Use
				<code>aria-labelledby</code>
				when the label is provided by another element.
			</p>

			<p>
				Using
				<a href="/messaging/modal-controller"><code>modal-controller</code></a>
				with
				<code>useModalDialog</code>
				is recommended, as opposed to creating individual modals within other components.
			</p>
		</template>

		<component-props>
			<component-prop id="prop-initially-open">
				<template #name>initiallyOpen</template>

				<template #type>Boolean</template>

				<template #default-value>true</template>

				<p>
					Whether the dialog should open itself immediately. This is true by default for use with
					<code>modal-controller</code>
					, but will likely need to be set to false if used directly.
				</p>
			</component-prop>

			<component-prop id="prop-focus-dialog-on-open">
				<template #name>focusDialogOnOpen</template>

				<template #type>Boolean</template>

				<template #default-value>false</template>

				<p>
					When
					<code>true</code>
					, focus the dialog itself when it opens. When
					<code>false</code>
					, an autofocus descendant receives focus when provided; otherwise, the dialog receives
					focus.
				</p>
			</component-prop>

			<component-prop id="prop-inert">
				<template #name>inert</template>

				<template #type>Boolean</template>

				<template #default-value>false</template>

				<p>
					When true, hides this dialog and prevents interaction. Forwarded to the underlying
					<code>base-modal</code>
					and set on covered dialogs by
					<code>modal-controller</code>
					.
				</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-title">
				<template #name>title</template>

				<p>
					The visible title of the dialog. If omitted, pass
					<code>aria-label</code>
					or
					<code>aria-labelledby</code>
					to the component for proper labelling.
				</p>
			</component-slot>

			<component-slot id="slot-default">
				<template #name>default</template>

				<p>The main content of the dialog.</p>
			</component-slot>

			<component-slot id="slot-actions">
				<template #name>actions</template>

				<p>Any specific action buttons the user should be able to interact with.</p>
			</component-slot>
		</component-slots>

		<component-events>
			<component-event id="event-dialog:close">
				<template #name>dialog:close</template>

				<p>
					Fired after the dialog finishes closing, including its exit animation. Reduced motion
					keeps it immediate.
				</p>
			</component-event>
		</component-events>

		<component-methods>
			<component-method id="method-open">
				<template #name>
					<code>open</code>
				</template>

				<p>Open the dialog.</p>
			</component-method>

			<component-method id="method-close">
				<template #name>
					<code>close</code>
				</template>

				<p>Close the dialog.</p>
			</component-method>
		</component-methods>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="modal-dialog"</template>
				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-title">
				<template #attribute>data-part="title"</template>
				<p>
					The title element. Present when the
					<code>title</code>
					slot is populated.
				</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-actions">
				<template #attribute>data-part="actions"</template>
				<p>
					The actions area. Present when the
					<code>actions</code>
					slot is populated.
				</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-state">
				<template #attribute>data-state</template>
				<p>
					Set to the dialog variant:
					<code>"dialog"</code>
					or
					<code>"alert"</code>
					.
				</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-modal-dialog />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents modal focus, inert background and close behaviour.
 */
import PlaygroundModalDialog from "./fragments/playground-modal-dialog.vue";
</script>
