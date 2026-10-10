<template>
	<component-page>
		<template #title>Accordion group</template>

		<template #introduction>
			<p>
				<code>accordion-group</code>
				represents an accordion and is used in conjunction with
				<code>accordion-panel</code>
				, which represents each panel in the group, to create a set of accessible content.
			</p>
			<p>
				Accordions are very much like tabs, but display content vertically. Accordions provide a few
				benefits, one of which is that there isn't really a physical limit to the number of
				accordion panels, as they’re displayed vertically. To that point, accordion buttons can also
				have more text explaining their purpose, though this should be kept to an absolute minimum.
			</p>
			<p>Another advantage is that multiple (or all) panels can be displayed at once.</p>
			<p>
				Accordions should only really be used with content, however, and should not be used to hide
				panels of a form. If this is the case, it is likely that the form is too complex and should
				be split over multiple pages. If a user needs to compare two panels or change between them
				regularly,
				<router-link :to="{ name: 'tab-group' }">
					<code>tab-group</code>
				</router-link>
				is a better choice as content does’t move.
			</p>
			<p>
				If only one panel is needed, to provide further context, for example, use the
				<router-link :to="{ name: 'summary-details' }">
					<code>summary-details</code>
				</router-link>
				element instead.
			</p>
			<p>
				When 6 or fewer panels are present, each panel's content is wrapped in
				<code>role="region"</code>
				with
				<code>aria-labelledby</code>
				pointing to the panel title, making each panel a named landmark for screen reader
				navigation. Above 6 panels the region role is omitted to avoid cluttering the landmark list.
			</p>
		</template>

		<component-props>
			<component-prop id="prop-heading-level">
				<template #name>headingLevel</template>

				<template #type>String</template>

				<template #default-value>h2</template>

				<p>The heading level to use for all panels.</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-default">
				<template #name>default</template>

				<p>
					The
					<code>default</code>
					slot contains the
					<code>accordion-panel</code>
					components that represent the content.
				</p>
			</component-slot>

			<component-slot id="slot-show-all-panels-label">
				<template #name>show-all-panels-label</template>

				<template #default-value>"Show all panels"</template>

				<p>The label for the button which shows all accordion panels.</p>
			</component-slot>

			<component-slot id="slot-hide-all-panels-label">
				<template #name>hide-all-panels-label</template>

				<template #default-value>"Hide all panels"</template>

				<p>The label for the button which hides all accordion panels.</p>
			</component-slot>

			<component-slot id="slot-show-panel-label">
				<template #name>show-panel-label</template>

				<template #default-value>"Show panel"</template>

				<p>The label for the individual panel buttons to show that panel.</p>
			</component-slot>

			<component-slot id="slot-hide-panel-label">
				<template #name>hide-panel-label</template>

				<template #default-value>"Hide panel"</template>

				<p>The label for the individual panel buttons to hide that panel.</p>
			</component-slot>

			<component-slot id="slot-accordion-panel-title">
				<template #name>
					title (
					<code>accordion-panel</code>
					)
				</template>

				<p>The title of the panel, which is used in the show / hide button.</p>
			</component-slot>

			<component-slot id="slot-accordion-panel-introduction">
				<template #name>
					introduction (
					<code>accordion-panel</code>
					)
				</template>

				<p>
					Any introduction to further explain the panel's content. If used, this should be as short
					as possible.
				</p>
			</component-slot>

			<component-slot id="slot-accordion-panel-default">
				<template #name>
					default (
					<code>accordion-panel</code>
					)
				</template>

				<p>The content of the accordion panel, which is shown when the panel is visible.</p>

				<table>
					<thead>
						<tr>
							<th>Prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>isOpen</code></td>
							<td><code>boolean</code></td>
							<td>Whether this panel is currently open.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-accordion-panel-show-panel-label">
				<template #name>
					show-panel-label (
					<code>accordion-panel</code>
					)
				</template>

				<template #default-value>"Show panel"</template>

				<p>
					The label to show this panel. Overrides the
					<code>show-panel-label</code>
					slot in the parent
					<code>accordion-group</code>
					.
				</p>

				<table>
					<thead>
						<tr>
							<th>Prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>isOpen</code></td>
							<td><code>boolean</code></td>
							<td>Whether this panel is currently open.</td>
						</tr>
						<tr>
							<td><code>toggle</code></td>
							<td><code>function</code></td>
							<td>Toggle the open state of this panel.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-accordion-panel-hide-panel-label">
				<template #name>
					hide-panel-label (
					<code>accordion-panel</code>
					)
				</template>

				<template #default-value>"Hide panel"</template>

				<p>
					The label to hide this panel. Overrides the
					<code>hide-panel-label</code>
					slot in the parent
					<code>accordion-group</code>
					.
				</p>

				<table>
					<thead>
						<tr>
							<th>Prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>isOpen</code></td>
							<td><code>boolean</code></td>
							<td>Whether this panel is currently open.</td>
						</tr>
						<tr>
							<td><code>toggle</code></td>
							<td><code>function</code></td>
							<td>Toggle the open state of this panel.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>
		</component-slots>

		<component-keyboard-interaction>
			<p>With at least two panel triggers, when focus is on one of them:</p>

			<table>
				<thead>
					<tr>
						<th>Key</th>
						<th>Action</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td><code>ArrowDown</code></td>
						<td>Focus the next panel trigger, wrapping to the first.</td>
					</tr>
					<tr>
						<td><code>ArrowUp</code></td>
						<td>Focus the previous panel trigger, wrapping to the last.</td>
					</tr>
					<tr>
						<td><code>Home</code></td>
						<td>Focus the first panel trigger.</td>
					</tr>
					<tr>
						<td><code>End</code></td>
						<td>Focus the last panel trigger.</td>
					</tr>
				</tbody>
			</table>
		</component-keyboard-interaction>

		<component-styling-hooks>
			<component-styling-hook id="hook-accordion-group-data-component">
				<template #attribute>data-component="accordion-group"</template>
				<p>
					Present on the root element of
					<code>accordion-group</code>
					. Use to scope styles to this component.
				</p>
			</component-styling-hook>

			<component-styling-hook id="hook-accordion-group-data-part-controls">
				<template #attribute>
					data-part="controls" (
					<code>accordion-group</code>
					)
				</template>
				<p>The container holding the expand all and collapse all buttons.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-accordion-panel-data-component">
				<template #attribute>data-component="accordion-panel"</template>
				<p>
					Present on the root element of each
					<code>accordion-panel</code>
					.
				</p>
			</component-styling-hook>

			<component-styling-hook id="hook-accordion-panel-data-part-trigger">
				<template #attribute>
					data-part="trigger" (
					<code>accordion-panel</code>
					)
				</template>
				<p>The button that shows or hides this panel.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-accordion-panel-data-part-content">
				<template #attribute>
					data-part="content" (
					<code>accordion-panel</code>
					)
				</template>
				<p>The content region revealed when the panel is open.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-accordion-panel-data-state">
				<template #attribute>
					data-state (
					<code>accordion-panel</code>
					)
				</template>
				<p>
					Set to
					<code>"open"</code>
					when the panel is visible,
					<code>"closed"</code>
					when hidden. Present on the root element of each
					<code>accordion-panel</code>
					.
				</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-accordion-group />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents grouped disclosure panels and their accessible controls.
 */
import PlaygroundAccordionGroup from "./fragments/playground-accordion-group.vue";
</script>
