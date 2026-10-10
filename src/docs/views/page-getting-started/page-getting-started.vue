<template>
	<div class="prose prose-stone dark:prose-invert *:animate-fade-in *:stagger">
		<h1>Getting started</h1>

		<h2>Importing components</h2>

		<h3>Automatic imports (recommended)</h3>

		<p>
			Using
			<link-tag
				v-bind="{ href: 'https://github.com/unplugin/unplugin-vue-components', external: true }"
			>
				unplugin-vue-components
			</link-tag>
			and the library's resolver, components are automatically imported only when used.
		</p>

		<code-block v-bind="{ code: resolverConfigExample, file: 'vite.config.js' }" />

		<h3>Named imports (optional)</h3>

		<p>
			If you'd rather import components explicitly, or you aren't using
			<code>unplugin-vue-components</code>
			, you can import components individually.
		</p>

		<code-block :code="namedImportExample" />

		<h3>Global plugin (fallback)</h3>

		<p>
			The simplest option is with the Vue plugin, which will register every component globally in
			your main file. There's nothing to import in your templates, but the whole library is bundled
			whether you use it or not. Best for prototyping, or apps that use most of the components.
		</p>

		<code-block :code="pluginSetupCode" />

		<h3>Overriding a component</h3>

		<p>
			The simplest way to use an override component that shares the name of the component it
			overrides is to register it globally. When doing so, make sure to exclude the original
			component from automatic imports.
		</p>

		<code-block v-bind="{ code: overridesExample, file: 'overrides.js' }" />

		<code-block v-bind="{ code: overrideRegistrationExample, file: 'main.js' }" />

		<code-block v-bind="{ code: overrideResolverExample, file: 'vite.config.js' }" />

		<h2>Stylesheets and Tailwind</h2>

		<p>
			Each component is styled with Tailwind, so each project needs Tailwind (version 4) as well.
			You also need to import the library styles so component CSS and generated utility classes are
			available. Import this into your Tailwind entry stylesheet (e.g. `main.css`):
		</p>

		<code-block :code="sourceExample" />

		<p>
			The
			<router-link :to="{ name: 'theming' }">theming guide</router-link>
			covers the stylesheets to include and how to re-colour the library with your own brand.
		</p>

		<h2>Using a component</h2>

		<p>
			Once the library is set up, you can use any component by tag anywhere in your app. For
			example:
		</p>

		<pre>
&lt;ui-button @click="doMagic"&gt;
	🪄 Bibbidi-Bobbidi-Boo
&lt;/ui-button&gt;</pre>

		<h2>Available components</h2>

		<p>
			You can find more information about each component on its relevant documentation page. For
			example,
			<router-link :to="{ name: 'form-field' }">
				<code>form-field</code>
			</router-link>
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
