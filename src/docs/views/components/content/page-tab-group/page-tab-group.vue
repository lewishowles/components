<template>
	<component-page>
		<template #title>Tab group</template>

		<template #introduction>
			<p>
				<code>tab-group</code>
				represents a group of tabs and is used in conjunction with
				<code>tab-item</code>
				, which represents each tab in the group, to create a set of accessible tabbed content.
			</p>
			<p>
				Note that neither
				<code>tab-group</code>
				nor
				<code>tab-item</code>
				can be used without the other, hence their documentation being combined.
			</p>
			<p>
				Tabs are a good way to help a user focus on the task at hand, organising what could be an
				overwhelming number of options into distinct groups. A tab should clearly label its
				contents, meaning the user has to do the minimum thinking to determine where to look for the
				item they need.
			</p>
			<p>
				However, tabs may also mean a page is too complex, and other solutions should be considered.
			</p>
			<p>
				Tabs shouldn’t be represented by icons only, which would increase the user’s mental load
				unnecessarily.
			</p>
			<p>
				Finally, if at all possible, avoiding a large number of tabs is preferable, as it suggests
				that there is too much happening on a single screen.
			</p>
			<p>If tabs only contain content, an Accordion may be a better choice.</p>
		</template>

		<component-props>
			<component-prop id="prop-activation">
				<template #name>activation</template>

				<template #type>String</template>

				<template #default-value>"auto"</template>

				<p>
					Controls whether a focused tab becomes active automatically or only when it is activated.
					Use
					<code>"manual"</code>
					when activating a tab triggers a data fetch, for example.
				</p>
			</component-prop>

			<component-prop id="prop-remember-selection">
				<template #name>rememberSelection</template>

				<template #type>Boolean</template>

				<template #default-value>false</template>

				<p>
					Whether to remember the selected tab, updating the URL and allowing the appropriate tab to
					be reinstated on load. Note that when using this feature, tabs must be given custom IDs,
					as opposed to the default IDs, which are randomly generated.
				</p>
			</component-prop>

			<component-prop id="prop-id-tab-item">
				<template #name>
					id (
					<code>tab-item</code>
					)
				</template>

				<template #type>String</template>

				<template #default-value>null</template>

				<p>
					Any ID to apply to this tab. This can be used in conjunction with prop
					<code>rememberSelection</code>
					to reinstate tabs on page refresh. When providing an ID, ensure that it is unique.
				</p>
			</component-prop>

			<component-prop id="prop-initially-active-tab-item">
				<template #name>
					initiallyActive (
					<code>tab-item</code>
					)
				</template>

				<template #type>Boolean</template>

				<template #default-value>false</template>

				<p>Whether this tab is initially active.</p>
			</component-prop>

			<component-prop id="prop-icon-tab-item">
				<template #name>
					icon (
					<code>tab-item</code>
					)
				</template>

				<template #type>String</template>

				<template #default-value>null</template>

				<p>An icon to display with the tab button.</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-default">
				<template #name>default</template>

				<p>
					The
					<code>default</code>
					slot contains the
					<code>tab-item</code>
					components that represent the tabs.
				</p>
			</component-slot>

			<component-slot id="slot-label">
				<template #name>label</template>

				<p>An optional, strongly recommended, accessible label for the tab list.</p>
			</component-slot>

			<component-slot id="slot-tab-item-default">
				<template #name>
					default (
					<code>tab-item</code>
					)
				</template>

				<p>
					The
					<code>default</code>
					slot for
					<code>tab-item</code>
					contains the content of the tab.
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
							<td><code>isActive</code></td>
							<td><code>boolean</code></td>
							<td>Whether this tab is currently active.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-tab-item-label">
				<template #name>
					label (
					<code>tab-item</code>
					)
				</template>

				<p>The label for this tab, to be displayed in the tab bar.</p>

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
							<td><code>isActive</code></td>
							<td><code>boolean</code></td>
							<td>Whether this tab is currently active.</td>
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
							<code>ArrowLeft</code>
							/
							<code>ArrowUp</code>
						</td>
						<td>
							Move focus to the previous tab, wrapping to the last tab. In automatic activation
							mode, also activate it.
						</td>
					</tr>
					<tr>
						<td>
							<code>ArrowRight</code>
							/
							<code>ArrowDown</code>
						</td>
						<td>
							Move focus to the next tab, wrapping to the first tab. In automatic activation mode,
							also activate it.
						</td>
					</tr>
					<tr>
						<td>
							<code>Enter</code>
							/
							<code>Space</code>
						</td>
						<td>In manual activation mode, activate the focused tab.</td>
					</tr>
				</tbody>
			</table>
		</component-keyboard-interaction>

		<component-methods>
			<component-method id="method-select">
				<template #name>
					<code>select</code>
					(
					<code>tab-item</code>
					)
				</template>

				<p>
					Activate this tab programmatically. Useful when external code needs to change which tab is
					active.
				</p>
			</component-method>
		</component-methods>

		<component-provides>
			<template #introduction>
				<p>
					<code>tab-group</code>
					provides methods under the
					<code>tab-group</code>
					namespace to enable other components to mimic a
					<code>tab-item</code>
					. If choosing to do so, however, you must ensure that all of the same accessibility
					features are present.
				</p>
			</template>

			<component-provide id="provide-register-tab">
				<template #name>
					<code>registerTab</code>
				</template>

				<p>Register an individual tab with the group.</p>

				<table>
					<thead>
						<tr>
							<th>Parameter</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>tab</code></td>
							<td><code>object</code></td>
							<td>The details of the tab to be registered.</td>
						</tr>
						<tr>
							<td><code>tab.tabId</code></td>
							<td><code>string</code></td>
							<td>A unique ID for this tab, used to link a tab and its panel together.</td>
						</tr>
						<tr>
							<td><code>tab.panelId</code></td>
							<td><code>string</code></td>
							<td>
								A unique ID for this tab's panel (or content), used to link a tab and its panel
								together.
							</td>
						</tr>
						<tr>
							<td><code>tab.active</code></td>
							<td><code>boolean</code></td>
							<td>Whether this tab is active when it initialises.</td>
						</tr>
						<tr>
							<td><code>tab.icon</code></td>
							<td><code>string</code></td>
							<td>
								Any icon to display beside the label in the tab bar, e.g.
								<code>icon-user</code>
								.
							</td>
						</tr>
					</tbody>
				</table>
			</component-provide>

			<component-provide id="provide-active-tab-id">
				<template #name>
					<code>activeTabId</code>
				</template>

				<p>
					A
					<code>ref</code>
					representing the currently active tab ID, allowing individual tabs to track whether they
					are active.
				</p>
			</component-provide>
		</component-provides>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="tab-group"</template>

				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-tab-list">
				<template #attribute>data-part="tab-list"</template>

				<p>The ordered list containing the tab buttons.</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-playgrounds>
			<playground-tab-group />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents accessible tabs and their associated panels.
 */
import PlaygroundTabGroup from "./fragments/playground-tab-group.vue";
</script>
