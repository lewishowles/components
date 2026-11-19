<template>
	<div class="prose *:animate-fade-in *:stagger">
		<h1>Styling hooks</h1>

		<p>
			Use styling hooks when you need to target part of a component from your own CSS. They are
			stable data attributes, so you don't need internal class names or deep selectors. The
			<code>*Classes</code>
			props still work alongside them, and those props suit most customisation. See
			<router-link :to="{ name: 'theming', hash: '#component-classes' }">
				Component classes
			</router-link>
			in the theming guide.
		</p>

		<h2><code>data-component</code></h2>

		<p>
			Each component puts
			<code>data-component</code>
			on its root element. Its value is the component's kebab-case name.
		</p>

		<code-block :code="dataComponentExample" />

		<h2><code>data-part</code></h2>

		<p>
			A component marks its named internal elements with
			<code>data-part</code>
			. Part names use kebab-case. Each component documents the parts it exposes. Examples include
			<code>trigger</code>
			,
			<code>content</code>
			,
			<code>panel</code>
			,
			<code>track</code>
			,
			<code>header</code>
			,
			<code>icon</code>
			,
			<code>controls</code>
			,
			<code>indicator</code>
			and
			<code>label</code>
			.
		</p>

		<code-block :code="dataPartExample" />

		<h2>
			<code>data-state</code>
			and boolean attributes
		</h2>

		<p>
			Components put their current state in data attributes, so you can style it without relying on
			classes that change.
		</p>

		<p>
			<code>data-state</code>
			gives you a value for each state. An accordion panel, for example, has
			<code>open</code>
			and
			<code>closed</code>
			values. You can style its opening and closing transitions differently:
		</p>

		<code-block :code="dataStateExample" />

		<p>
			Boolean attributes such as
			<code>data-checked</code>
			and
			<code>data-invalid</code>
			are present when the state is active and absent otherwise. Use them when only that state needs
			its own CSS:
		</p>

		<code-block :code="dataScopedExample" />

		<p>Each component documents which state attributes it uses and what values they take.</p>

		<h2>Targeting from CSS</h2>

		<p>Combine these attributes to target the element and state you need:</p>

		<code-block :code="cssExample" />

		<h2>Keeping styling and testing separate</h2>

		<p>
			<code>data-test</code>
			is only for tests. Keep your CSS on the styling hooks so test selectors stay separate.
		</p>
	</div>
</template>

<script setup>
/**
 * Explains the attributes exposed for component styling.
 */
import useTitle from "@/docs/composables/use-title/use-title";

// The page title setter shared by the docs app.
const { setTitle } = useTitle();

setTitle("Styling hooks");

// The example showing a component root styling attribute.
const dataComponentExample = `<!-- rendered HTML -->
<details data-component="floating-details">
	...
</details>`;

// The example showing an internal part styling attribute.
const dataPartExample = `<!-- rendered HTML -->
<div data-component="accordion-group">
	<div data-part="controls">...</div>
	<div data-component="accordion-panel" data-state="open">
		<h3>
			<button data-part="trigger">Section title</button>
		</h3>
		<div data-part="content">...</div>
	</div>
</div>`;

// The example showing an open or closed state attribute.
const dataStateExample = `<!-- open -->
<div data-component="accordion-panel" data-state="open">...</div>

<!-- closed -->
<div data-component="accordion-panel" data-state="closed">...</div>`;

// The example showing boolean state attributes on a checkbox and an input.
const dataScopedExample = `<!-- checked checkbox -->
<div data-component="form-checkbox" data-checked>
	<input type="checkbox" data-part="indicator" checked />
</div>

<!-- invalid input -->
<div data-component="form-input" data-invalid>...</div>`;

// The example styling an open accordion panel.
const cssExample = `/* Colour the trigger when the accordion panel is open. */
[data-component="accordion-panel"][data-state="open"] [data-part="trigger"] {
	color: var(--primary-text);
}

/* Give the open panel content a subtle background. */
[data-component="accordion-panel"][data-state="open"] [data-part="content"] {
	background-color: var(--surface-subtle);
}`;
</script>
