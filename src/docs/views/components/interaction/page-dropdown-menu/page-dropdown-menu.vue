<template>
	<component-page>
		<template #title>Dropdown menu</template>

		<template #introduction>
			<p>
				<code>dropdown-menu</code>
				provides an accessible action menu with a button trigger,
				<code>role="menu"</code>
				semantics, and full keyboard navigation. It's well suited to bulk action buttons, row-level
				controls in data tables, and any situation where a small set of actions needs to be
				de-cluttered from the interface. Until the
				<code>lg</code>
				breakpoint, the contents of
				<code>dropdown-menu</code>
				are shown as a sheet.
			</p>

			<p>
				For a simple disclosure panel or floating content area, use
				<router-link :to="{ name: 'floating-details' }">
					<code>floating-details</code>
				</router-link>
				instead.
			</p>

			<p>To build up a standardised menu, use the companion components:</p>

			<ul>
				<li>
					<code>dropdown-menu-button</code>
					, a styled action button
				</li>
				<li>
					<code>dropdown-menu-link</code>
					, a styled link
				</li>
				<li>
					<code>dropdown-menu-divider</code>
					, a visual divider between sections
				</li>
			</ul>
		</template>

		<component-props>
			<component-prop id="prop-button-classes">
				<template #name>buttonClasses</template>

				<template #type>string, array, object</template>

				<p>
					Additional classes applied to the trigger button. Defaults to the standard muted button
					styling.
				</p>
			</component-prop>

			<component-prop id="prop-details-classes">
				<template #name>detailsClasses</template>

				<template #type>Vue class binding</template>

				<template #default-value>null</template>

				<p>
					Additional classes to apply to the menu panel, merged on top of the panel's base styles.
					Any provided classes that conflict with base classes will override as necessary.
				</p>
			</component-prop>

			<component-prop id="prop-placement">
				<template #name>placement</template>

				<template #type>string</template>

				<template #default-value>below</template>

				<p>
					Preferred placement of the panel relative to the trigger:
					<code>"above"</code>
					or
					<code>"below"</code>
					. The panel flips to the opposite side automatically if it would clip the viewport edge.
					This prop does not affect placement or visibility in the narrow sheet presentation.
				</p>
			</component-prop>

			<component-prop id="prop-align">
				<template #name>align</template>

				<template #type>string</template>

				<template #default-value>start</template>

				<p>
					Preferred alignment of the panel relative to the trigger:
					<code>"start"</code>
					or
					<code>"end"</code>
					. The panel flips to the opposite side automatically if it would clip the viewport edge.
					This prop does not affect placement or visibility in the narrow sheet presentation.
				</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-summary">
				<template #name>summary</template>

				<p>The trigger button content.</p>

				<table>
					<thead>
						<tr>
							<th class="whitespace-nowrap">Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>open</code></td>
							<td><code>boolean</code></td>
							<td>Whether the menu is currently open.</td>
						</tr>
						<tr>
							<td><code>openMenu</code></td>
							<td><code>function</code></td>
							<td>Open the menu programmatically.</td>
						</tr>
						<tr>
							<td><code>closeMenu</code></td>
							<td><code>function</code></td>
							<td>Close the menu programmatically.</td>
						</tr>
						<tr>
							<td><code>toggleMenu</code></td>
							<td><code>function</code></td>
							<td>Toggle the menu open or closed.</td>
						</tr>
						<tr>
							<td><code>triggerProps</code></td>
							<td><code>object</code></td>
							<td>
								ARIA attributes (
								<code>aria-haspopup</code>
								,
								<code>aria-expanded</code>
								,
								<code>aria-controls</code>
								) to spread onto a custom trigger element.
							</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-default">
				<template #name>default</template>

				<p>The menu items, shown when the menu is open.</p>

				<table>
					<thead>
						<tr>
							<th class="whitespace-nowrap">Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>open</code></td>
							<td><code>boolean</code></td>
							<td>Whether the menu is currently open.</td>
						</tr>
					</tbody>
				</table>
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
						<td>
							<code>Enter</code>
							/
							<code>Space</code>
						</td>
						<td>Open the menu from its trigger.</td>
					</tr>
					<tr>
						<td>
							<code>ArrowDown</code>
							/
							<code>ArrowUp</code>
						</td>
						<td>
							Open the menu and focus its first item from the trigger; move between items in the
							menu.
						</td>
					</tr>
					<tr>
						<td><code>Home</code></td>
						<td>Focus the first menu item.</td>
					</tr>
					<tr>
						<td><code>End</code></td>
						<td>Focus the last menu item.</td>
					</tr>
					<tr>
						<td>Character keys</td>
						<td>Focus the first item whose label starts with the typed text.</td>
					</tr>
					<tr>
						<td><code>Escape</code></td>
						<td>Close the menu and return focus to its trigger.</td>
					</tr>
					<tr>
						<td><code>Tab</code></td>
						<td>Close the menu and move focus to the next element.</td>
					</tr>
				</tbody>
			</table>
		</component-keyboard-interaction>

		<component-events>
			<component-event id="event-open">
				<template #name>open</template>

				<p>Fired when the menu opens.</p>
			</component-event>

			<component-event id="event-close">
				<template #name>close</template>

				<p>Fired when the menu closes.</p>
			</component-event>
		</component-events>

		<component-methods>
			<component-method id="method-open-menu">
				<template #name>
					<code>openMenu</code>
				</template>

				<p>Open the menu programmatically.</p>
			</component-method>

			<component-method id="method-close-menu">
				<template #name>
					<code>closeMenu</code>
				</template>

				<p>Close the menu programmatically.</p>
			</component-method>
		</component-methods>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="dropdown-menu"</template>
				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-trigger">
				<template #attribute>data-part="trigger"</template>
				<p>The button that opens and closes the menu.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-panel">
				<template #attribute>data-part="panel"</template>
				<p>
					The floating panel containing the menu items. It stays in the page and hides when the menu
					closes.
				</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-state">
				<template #attribute>data-state</template>
				<p>
					Set to
					<code>"open"</code>
					when the menu is open,
					<code>"closed"</code>
					when it is not. Present on the root element and the panel.
				</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-dropdown-menu />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents button-triggered action menus and keyboard controls.
 */
import PlaygroundDropdownMenu from "./fragments/playground-dropdown-menu.vue";
</script>
