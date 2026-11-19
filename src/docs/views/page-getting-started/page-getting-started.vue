<template>
	<div class="prose *:animate-fade-in *:stagger">
		<h1>Getting started</h1>

		<h2>Install</h2>

		<p>Install the components library:</p>

		<code-block :code="installExample" />

		<h2>Importing components</h2>

		<h3>Automatic imports (recommended)</h3>

		<p>
			Add
			<link-tag
				v-bind="{ href: 'https://github.com/unplugin/unplugin-vue-components', external: true }"
			>
				unplugin-vue-components
			</link-tag>
			with the library's resolver, and each component is imported only when you use it.
		</p>

		<code-block v-bind="{ code: resolverConfigExample, file: 'vite.config.js' }" />

		<h3>Named imports (optional)</h3>

		<p>
			You can import a component by name if you prefer explicit imports or don't use
			<code>unplugin-vue-components</code>
			.
		</p>

		<code-block :code="namedImportExample" />

		<h3>Global plugin (fallback)</h3>

		<p>
			The Vue plugin registers every component globally in your main file, so you can use their tags
			without importing them. It bundles the whole library, even if you use only a few components,
			so is best used with prototypes and apps that use most of the library.
		</p>

		<code-block :code="pluginSetupCode" />

		<h3>Overriding a component</h3>

		<p>
			To replace a component with one that has the same name, register your version globally.
			Exclude the original component from automatic imports so it doesn't take your version's place.
		</p>

		<code-block v-bind="{ code: overridesExample, file: 'overrides.js' }" />

		<code-block v-bind="{ code: overrideRegistrationExample, file: 'main.js' }" />

		<code-block v-bind="{ code: overrideResolverExample, file: 'vite.config.js' }" />

		<h2>Stylesheets and Tailwind</h2>

		<p>
			The library styles use Tailwind, so your project needs Tailwind version 4. Import the library
			styles in your Tailwind entry stylesheet, such as
			<code>main.css</code>
			, to get the component CSS and generated utility classes:
		</p>

		<code-block :code="sourceExample" />

		<p>
			See the
			<router-link :to="{ name: 'theming' }">theming guide</router-link>
			for the stylesheets you can include and how to use your own brand colours.
		</p>

		<h2>Using a component</h2>

		<p>After setup, you can use any component by its tag anywhere in your app. Here's a button:</p>

		<pre>
&lt;ui-button @click="doMagic"&gt;
	🪄 Bibbidi-Bobbidi-Boo
&lt;/ui-button&gt;</pre>

		<h2>Available components</h2>

		<p>
			Each component has its own documentation page. For example, see
			<router-link :to="{ name: 'form-field' }">
				<code>form-field</code>
			</router-link>
			.
		</p>
	</div>
</template>

<script setup>
/**
 * Explains how to install and configure the component library.
 */
import useTitle from "@/docs/composables/use-title/use-title";

// The page title setter shared by the docs app.
const { setTitle } = useTitle();

setTitle("Getting started");

// The command that installs the components library.
const installExample = `bun install @lewishowles/components`;

// The example installing the component library as a Vue plugin.
const pluginSetupCode = `import { createApp } from "vue";
import App from "./App.vue";
import components from "@lewishowles/components";

const app = createApp(App);

app.use(components);
app.mount("#app");`;

// The stylesheet import shown in the setup guide.
const sourceExample = `@import "@lewishowles/components/styles";`;
// The script tag name, kept out of the example text so the SFC parser
// does not read it as this file's closing tag.
const scriptTag = "script";

// The example importing a component by name.
const namedImportExample = `<${scriptTag} setup>
import { UiButton } from "@lewishowles/components";
</${scriptTag}>

<template>
	<ui-button @click="doMagic">
		🪄 Bibbidi-Bobbidi-Boo
	</ui-button>
</template>`;

// The example configuring automatic component resolution.
const resolverConfigExample = `import { componentsResolver } from "@lewishowles/components/resolver";
import Components from "unplugin-vue-components/vite";

export default defineConfig({
	plugins: [
		Components({ resolvers: [componentsResolver()] }),
	],
});`;

// The example mapping a component to a local replacement.
const overridesExample = `import UiButton from "./translations/ui-button.vue";

export const overrides = { "ui-button": UiButton };
`;

// The example registering local component overrides.
const overrideRegistrationExample = `import { overrides } from "./overrides";

Object.entries(overrides).forEach(([name, component]) => {
	app.component(name, component);
});
`;

// The example resolving local component overrides.
const overrideResolverExample = `import { overrides } from "./overrides";

Components({
	resolvers: [componentsResolver({ exclude: Object.keys(overrides) })],
});`;
</script>
