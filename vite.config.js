import { alias } from "./support/aliases.js";
import { componentAutoImports } from "./support/plugins/component-auto-imports.js";
import { defineConfig, lazyPlugins } from "vite-plus";
import { URL, fileURLToPath } from "node:url";
import fmt from "./.oxfmtrc.json" with { type: "json" };
import { comments, lintConfig, vue as vueLint } from "@lewishowles/lint-config/layers";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";

import {
	createComponentSource,
	createNamedExports,
	publishDeclarations,
	publishStylesheets,
} from "./support/plugins/index.js";

// Every shared comment rule set to off, applied to the folders and files in the
// exemption list below.
const commentRulesOff = Object.fromEntries(
	Object.keys(comments.rules).map((rule) => [rule, "off"]),
);

// The lint settings for `vp lint`. It reads only this block, so the shared
// lint-config layers and the library's own environments and globals all
// live here.
const lint = lintConfig([vueLint, comments], {
	env: {
		builtin: true,
		browser: true,
	},
	globals: {
		defineEmits: "readonly",
		defineExpose: "readonly",
		defineModel: "readonly",
		defineOptions: "readonly",
		defineProps: "readonly",
		defineSlots: "readonly",
		withDefaults: "readonly",
	},
	ignorePatterns: ["**/dist/*", "**/dist-docs/*", "**/.*"],
	overrides: [
		// Keep the blank-line rule off in tests until lint-config stops
		// removing the blank line between a test's actions and assertions.
		{
			files: ["**/*.test.js", "**/*.pw.js"],
			rules: {
				"@stylistic/padding-line-between-statements": "off",
			},
		},
		{
			files: [
				"bin/**/*.js",
				"src/cli/**/*.js",
				"test/playwright*.config.js",
				"src/components/form/form-file/form-file.pw.js",
			],
			env: {
				node: true,
			},
		},
		// Node loads these files directly, so the @/ alias doesn't work there
		// and
		// they keep their relative ../ imports. The registration test imports
		// support/, which has no alias.
		{
			files: [
				"bin/**",
				"src/cli/**",
				"support/**",
				"test/playwright-ct.config.js",
				"src/components/component-registration.test.js",
			],
			rules: {
				"import/no-relative-parent-imports": "off",
			},
		},
		// The exemption list: folders and files whose comments don't meet the
		// shared comment rules yet. Remove an entry once its comments are
		// fixed, so the list only ever shrinks.
		{
			files: [
				"src/assets/**",
				"src/cli/**",
				"src/components/component-metadata.completeness.test.js",
				"src/components/component-metadata.js",
				"src/components/component-registration.test.js",
				"src/components/index.js",
				"src/docs/composables/**",
				"src/docs/helpers/**",
				"src/docs/views/components/chart/**",
				"src/docs/views/components/composables/**",
				"src/docs/views/components/content/**",
				"src/docs/views/components/display/**",
				"src/docs/views/components/general/**",
				"src/docs/views/components/icon/**",
				"src/docs/views/components/interaction/**",
				"src/docs/views/components/messaging/**",
				"src/docs/views/components/navigation/**",
				"src/docs/views/composables/**",
				"src/docs/views/fragments/**",
				"src/docs/views/helpers/**",
				"src/docs/views/page-getting-started/**",
				"src/docs/views/page-home/**",
				"src/docs/views/page-styling-hooks/**",
				"src/docs/views/page-theming/**",
				"src/docs/views/utilities/**",
				"src/layout/**",
				"src/router/**",
				"src/utilities/**",
				"src/App.vue",
				"src/index.js",
				"src/main.js",
				"src/resolver.d.ts",
				"src/resolver.js",
				"test/**",
				"support/**",
				"scripts/**",
				"bin/**",
			],
			rules: commentRulesOff,
		},
	],
	options: {
		typeAware: false,
		typeCheck: false,
	},
});

export default defineConfig({
	staged: {
		"*": "vp check --fix",
		"src/{composables,utilities}/**/*.js": "bun run check:declarations",
	},
	fmt,
	lint,
	optimizeDeps: {
		exclude: ["microlighter"],
	},
	plugins: lazyPlugins(() => [
		vue(),
		componentAutoImports(),
		tailwindcss(),
		createComponentSource(),
		createNamedExports(),
		publishDeclarations(),
		publishStylesheets(),
		vueDevTools(),
	]),
	resolve: {
		alias,
	},
	build: {
		lib: {
			entry: {
				components: fileURLToPath(new URL("./src/index.js", import.meta.url)),
				composables: fileURLToPath(new URL("./src/composables/index.js", import.meta.url)),
				utilities: fileURLToPath(new URL("./src/utilities/index.js", import.meta.url)),
				resolver: fileURLToPath(new URL("./src/resolver.js", import.meta.url)),
			},
			cssFileName: "components",
			formats: ["es"],
		},
		rollupOptions: {
			external: ["vue"],
			output: {
				globals: {
					vue: "Vue",
				},
			},
		},
	},
});
