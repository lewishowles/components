<template>
	<div class="prose *:animate-fade-in *:stagger">
		<h1>Theming</h1>

		<p>
			The components library is themeable with CSS variables in your own stylesheet. The theme has
			two layers, and you'll usually only need to change the first one.
		</p>

		<h2>Using the stylesheets</h2>

		<p>
			The library styles use Tailwind, so your project needs Tailwind version 4. Import the library
			styles in your Tailwind entry stylesheet to get the component CSS and generated utility
			classes.
			<strong>With no custom CSS, this is all you need</strong>
			:
		</p>

		<code-block :code="sourceExample" />

		<p>
			You can change colours, fonts, motion, shadows and component classes, or fork a whole
			stylesheet for more control.
		</p>

		<h2>How the theme works</h2>

		<p>
			The first layer holds five colour scales: primary, danger, warning, success, and info. Each
			runs from
			<code>50</code>
			(the lightest shade) to
			<code>950</code>
			(the darkest). These scales hold the base colours, and they're what you override if you want
			to make different choices. This is particularly useful for changing primary to match your
			brand.
		</p>

		<p>
			The second layer holds semantic tokens. A component asks for "the primary fill" or "normal
			body text" instead of "purple 800". Each token is based on the colour scales, with one value
			for light mode and one for dark mode.
		</p>

		<h2>Colour</h2>

		<p>
			Set the colour scale variables you want to change in your own
			<code>:root</code>
			, after the library import. Any values set here replace the defaults from the library.
		</p>

		<code-block :code="overrideExample" />

		<p>
			This changes everything that uses
			<code>--primary-500</code>
			. To change more of the palette, override the shades your brand uses. The colour scales table
			below lists every variable.
		</p>

		<h3>Colour scales</h3>

		<p>
			Each colour family has variables from
			<code>--{name}-50</code>
			through
			<code>--{name}-950</code>
			. The default colours come from Tailwind palettes.
		</p>

		<table>
			<caption class="sr-only">Colour scale variables and default palettes</caption>
			<thead>
				<tr>
					<th scope="col">Family</th>
					<th scope="col">Variables</th>
					<th scope="col">Default palette</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">Primary</th>
					<td>
						<code>--primary-50</code>
						…
						<code>--primary-950</code>
					</td>
					<td>Purple</td>
				</tr>
				<tr>
					<th scope="row">Danger</th>
					<td>
						<code>--danger-50</code>
						…
						<code>--danger-950</code>
					</td>
					<td>Red</td>
				</tr>
				<tr>
					<th scope="row">Warning</th>
					<td>
						<code>--warning-50</code>
						…
						<code>--warning-950</code>
					</td>
					<td>Yellow</td>
				</tr>
				<tr>
					<th scope="row">Success</th>
					<td>
						<code>--success-50</code>
						…
						<code>--success-950</code>
					</td>
					<td>Green</td>
				</tr>
				<tr>
					<th scope="row">Info</th>
					<td>
						<code>--info-50</code>
						…
						<code>--info-950</code>
					</td>
					<td>Blue</td>
				</tr>
			</tbody>
		</table>

		<h2>Semantic tokens</h2>

		<p>
			Each intent (primary, danger, warning, success, info) has five roles. Use a role's utility
			instead of a numbered shade when you can. It picks the right shade for light and dark mode.
		</p>

		<table>
			<caption class="sr-only">Semantic colour roles and utilities</caption>
			<thead>
				<tr>
					<th scope="col">Role</th>
					<th scope="col">Utility</th>
					<th scope="col">What it's for</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">Fill</th>
					<td><code>bg-primary</code></td>
					<td>A solid background, such as a primary button or a danger banner</td>
				</tr>
				<tr>
					<th scope="row">Foreground</th>
					<td><code>text-primary-foreground</code></td>
					<td>Text that sits on top of a fill, kept readable</td>
				</tr>
				<tr>
					<th scope="row">Text</th>
					<td><code>text-primary</code></td>
					<td>Coloured text and icons</td>
				</tr>
				<tr>
					<th scope="row">Border</th>
					<td><code>border-primary</code></td>
					<td>A border that matches the text shade</td>
				</tr>
				<tr>
					<th scope="row">Subtle</th>
					<td><code>bg-primary-subtle</code></td>
					<td>A soft tint behind content, like a quiet alert</td>
				</tr>
			</tbody>
		</table>

		<p>
			Replace
			<code>primary</code>
			with any other intent to get the same five utilities.
		</p>

		<h2>Neutral tokens</h2>

		<p>
			Surfaces, body text, borders, and control states also have colour tokens. You can use the
			surface, text, and border utilities wherever Tailwind expects a colour: backgrounds, text,
			borders, dividers, rings, and outlines. Control tokens hold the matching colours for component
			states.
		</p>

		<table>
			<caption class="sr-only">Neutral colour utilities and control tokens</caption>
			<thead>
				<tr>
					<th scope="col">Utility or token</th>
					<th scope="col">Role</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row"><code>bg-surface</code></th>
					<td>Page and card background</td>
				</tr>
				<tr>
					<th scope="row"><code>bg-surface-subtle</code></th>
					<td>A slightly raised panel</td>
				</tr>
				<tr>
					<th scope="row"><code>bg-surface-sunken</code></th>
					<td>A recessed well</td>
				</tr>
				<tr>
					<th scope="row"><code>bg-surface-elevated</code></th>
					<td>A raised panel above the page surface</td>
				</tr>
				<tr>
					<th scope="row"><code>text-content</code></th>
					<td>Body text</td>
				</tr>
				<tr>
					<th scope="row"><code>text-content-strong</code></th>
					<td>Headings and emphasis</td>
				</tr>
				<tr>
					<th scope="row"><code>text-content-muted</code></th>
					<td>Secondary text</td>
				</tr>
				<tr>
					<th scope="row">
						<code>border-border</code>
						,
						<code>divide-border</code>
					</th>
					<td>Default border and divider colour</td>
				</tr>
				<tr>
					<th scope="row">
						<code>border-border-strong</code>
						,
						<code>divide-border-strong</code>
					</th>
					<td>A stronger border and divider colour</td>
				</tr>
				<tr>
					<th scope="row"><code>--control-padding-block</code></th>
					<td>Space above and below text in buttons and form fields</td>
				</tr>
				<tr>
					<th scope="row"><code>--control-border-width</code></th>
					<td>Border width of bordered controls</td>
				</tr>
				<tr>
					<th scope="row"><code>--control-icon-size</code></th>
					<td>Width and height of icon-only controls</td>
				</tr>
				<tr>
					<th scope="row"><code>--control-content-muted</code></th>
					<td>Muted text for component states</td>
				</tr>
				<tr>
					<th scope="row"><code>--control-surface-elevated</code></th>
					<td>Raised background for component states</td>
				</tr>
				<tr>
					<th scope="row"><code>--control-surface-subtle</code></th>
					<td>Subtle background for component states</td>
				</tr>
				<tr>
					<th scope="row"><code>--control-surface-sunken</code></th>
					<td>Sunken background for component states</td>
				</tr>
			</tbody>
		</table>

		<h2>Numbered shades and roles are different things</h2>

		<p>These two utilities look alike but do different jobs:</p>

		<p>
			<code>bg-primary-500</code>
			is a specific shade on the scale. You can use numbered shades for backgrounds, text, borders,
			dividers, rings, and outlines. Choose one when you need an exact shade.
		</p>

		<p>
			<code>bg-primary</code>
			is a role. It already has the right shade for the job, and changes shade between light and
			dark mode. Use roles for most styling, and choose a numbered shade when a role doesn't cover
			what you need.
		</p>

		<p>
			Fills that show a state, such as checked controls, pressed toggles, progress bars, completed
			steps, and the current page in pagination, use the shared
			<code>--control-selected-surface</code>
			and related selected variables. The primary button's visible fill uses
			<code>--primary-gradient</code>
			,
			<code>--primary-gradient-hover</code>
			, and
			<code>--primary-gradient-active</code>
			. The solid colour underneath uses
			<code>--primary-fill</code>
			. Text on the primary button and selected controls in light mode uses
			<code>--primary-foreground</code>
			. Text on selected controls in dark mode uses
			<code>--control-selected-foreground</code>
			.
		</p>

		<p>
			To turn off the primary button gradient and show its solid
			<code>--primary-fill</code>
			, set all three gradients to
			<code>none</code>
			in your own
			<code>:root</code>
			, after the library import:
		</p>

		<code-block :code="gradientOffExample" />

		<p>After changing the primary palette, check text contrast against every gradient colour.</p>

		<h2>Dark mode</h2>

		<p>
			To turn on dark mode, add the
			<code>dark</code>
			class to a parent element, usually
			<code>&lt;html&gt;</code>
			. Every semantic token then uses its dark value, so you don't need to restyle the components.
		</p>

		<code-block :code="darkModeExample" />

		<p>
			If you change a colour scale, your colours carry through to both modes. Dark mode uses the
			same scales you override.
		</p>

		<h2>Typography</h2>

		<p>
			Importing the library styles loads Allo for body text and UI elements, and Geist Mono for code
			and other monospace text. Both font packages come with the library, so you don't need to
			install them separately.
		</p>

		<p>
			If you import separate library stylesheets instead of the main stylesheet, also import
			<code>@lewishowles/components/styles/font</code>
			to load both fonts from the library:
		</p>

		<code-block :code="fontStylesExample" />

		<p>
			If you copy
			<code>font.css</code>
			into your project (or
			<code>main.css</code>
			, which imports it), install
			<code>allo-font</code>
			and
			<code>@fontsource-variable/geist-mono</code>
			there. The copied stylesheets keep their font imports, so those packages must be resolvable
			from your project.
		</p>

		<p>
			To use different fonts, load them in your project, for example from their own font packages,
			and override the Tailwind theme variables in your own
			<code>@theme</code>
			block after the library styles.
			<code>theme.css</code>
			sets the defaults:
			<code>--font-sans</code>
			for body text and UI elements, and
			<code>--font-mono</code>
			for code and other monospace text. Both stacks fall back to system fonts, so you can change
			just the first font if you prefer.
		</p>

		<code-block :code="fontExample" />

		<p>
			The browser normally doesn't download a font you replace this way, unless your app preloads
			it.
		</p>

		<p>
			Headings use a sharper version of Allo than body text. Their
			<code>ROND</code>
			roundness axis is 20, instead of the default 50.
		</p>

		<h2>Motion</h2>

		<p>You can change the timing of transitions and animations with these theme variables.</p>

		<table>
			<caption class="sr-only">Motion timing and easing defaults</caption>
			<thead>
				<tr>
					<th scope="col">Token</th>
					<th scope="col">Use</th>
					<th scope="col">Default</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row"><code>--duration-quick</code></th>
					<td>Interactive states</td>
					<td>150ms</td>
				</tr>
				<tr>
					<th scope="row"><code>--duration-standard</code></th>
					<td>Entrances and reveals</td>
					<td>250ms</td>
				</tr>
				<tr>
					<th scope="row"><code>--duration-exit</code></th>
					<td>Exits</td>
					<td>150ms</td>
				</tr>
				<tr>
					<th scope="row"><code>--ease-out</code></th>
					<td>Transitions</td>
					<td><code>cubic-bezier(0.22, 1, 0.36, 1)</code></td>
				</tr>
				<tr>
					<th scope="row"><code>--ease-in-out</code></th>
					<td>Fade animations</td>
					<td><code>cubic-bezier(0.65, 0, 0.35, 1)</code></td>
				</tr>
			</tbody>
		</table>

		<p>
			Override the values in your own
			<code>@theme</code>
			block after the library styles:
		</p>

		<code-block :code="motionExample" />

		<h2>Shadow</h2>

		<p>
			Soft shadows add depth alongside borders. Buttons and form fields already have a resting
			shadow, and buttons switch to a stronger one on hover. Primary and danger buttons keep their
			coloured glows in dark mode, where the other elevation shadows are off. Use these classes on
			your own elements:
		</p>

		<table>
			<caption class="sr-only">Shadow classes and tokens</caption>
			<thead>
				<tr>
					<th scope="col">Class or token</th>
					<th scope="col">Use</th>
					<th scope="col">Default</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">
						<code>shadow-elevation</code>
						/
						<code>--elevation-shadow</code>
					</th>
					<td>Resting shadow</td>
					<td><code>shadow-sm</code></td>
				</tr>
				<tr>
					<th scope="row">
						<code>shadow-elevation-hover</code>
						/
						<code>--elevation-shadow-hover</code>
					</th>
					<td>Stronger shadow on hover</td>
					<td><code>shadow-md</code></td>
				</tr>
				<tr>
					<th scope="row">
						<code>shadow-elevation-raised</code>
						/
						<code>--elevation-shadow-raised</code>
					</th>
					<td>More depth</td>
					<td><code>shadow-lg</code></td>
				</tr>
				<tr>
					<th scope="row">
						<code>--primary-gradient</code>
					</th>
					<td>Primary button fill</td>
					<td>Primary 600 to 800</td>
				</tr>
				<tr>
					<th scope="row"><code>--primary-gradient-hover</code></th>
					<td>Primary button fill on hover or focus</td>
					<td>Primary 700 to 900</td>
				</tr>
				<tr>
					<th scope="row"><code>--primary-gradient-active</code></th>
					<td>Primary button fill when pressed</td>
					<td>Primary 800 to 950</td>
				</tr>
				<tr>
					<th scope="row"><code>--button-highlight</code></th>
					<td>White top edge on primary, danger and pressed toggle buttons</td>
					<td>Inset shadow</td>
				</tr>
				<tr>
					<th scope="row"><code>--primary-glow</code></th>
					<td>Primary button glow, including dark mode</td>
					<td>Primary-coloured shadow</td>
				</tr>
				<tr>
					<th scope="row"><code>--primary-glow-hover</code></th>
					<td>Stronger primary button glow on hover or focus, including dark mode</td>
					<td>Primary-coloured shadow</td>
				</tr>
				<tr>
					<th scope="row"><code>--danger-glow</code></th>
					<td>Danger button glow, including dark mode</td>
					<td>Danger-coloured shadow</td>
				</tr>
				<tr>
					<th scope="row"><code>--danger-glow-hover</code></th>
					<td>Stronger danger button glow on hover or focus, including dark mode</td>
					<td>Danger-coloured shadow</td>
				</tr>
			</tbody>
		</table>

		<p>
			For example, use
			<code>class="shadow-elevation hover:shadow-elevation-hover"</code>
			on your own element. In your own CSS, use
			<code>var(--elevation-shadow)</code>
			instead of the class. Dark mode has no shadow because the border already marks the edge.
		</p>

		<p>
			To turn off every shadow, set all eight shadow tokens to
			<code>0 0 #0000</code>
			in your own
			<code>:root</code>
			, after the library import:
		</p>

		<code-block :code="shadowOffExample" />

		<p>
			Use that value instead of
			<code>none</code>
			, because these tokens also sit inside longer shadow lists, such as the focus ring on muted
			buttons, and
			<code>none</code>
			would remove the whole list.
		</p>

		<h2 id="component-classes">Component classes</h2>

		<p>
			Some components have
			<code>*Classes</code>
			props. The classes you pass are merged with the component's base styles. Set global defaults
			with
			<code>extendComponent</code>
			to change their styles across your app without editing CSS.
		</p>

		<h2>Fork a stylesheet</h2>

		<p>
			To change button shapes, form control sizes, border radii, or other structural styles, copy
			the stylesheet you want to change into your project. The CLI copies the version that matches
			your installed library:
		</p>

		<code-block :code="copyCliExample" />

		<p>
			By default, this command copies
			<code>dist/css/&lt;name&gt;.css</code>
			to
			<code>src/assets/css/&lt;name&gt;.css</code>
			. Use
			<code>--dest</code>
			or
			<code>-d</code>
			to choose another destination. The copy includes a header with the package version and a
			stylesheet diff command. The CLI asks before overwriting a file;
			<code>--force</code>
			skips that prompt.
		</p>

		<p>
			In your app's Tailwind entry stylesheet, such as
			<code>src/main.css</code>
			, replace the library import, and any
			<code>@import "tailwindcss"</code>
			line, with the imports below. The library source import lets Tailwind find the component
			classes. Import your copied stylesheet in place of the library version:
		</p>

		<code-block :code="forkEntryExample" />

		<p>
			The base import adds the library's default element styles, such as link colours and the
			keyboard focus ring. It also turns on the dark-mode variant and the tailwindcss-hocus plugin,
			so library components keep their
			<code>dark:</code>
			and
			<code>hocus:</code>
			(hover or focus) styles after you fork a stylesheet.
		</p>

		<p>
			If you copy
			<code>base.css</code>
			into your app (or
			<code>main.css</code>
			, which imports it), install
			<code>tailwindcss-hocus</code>
			in the app too. The library installs it for its own published stylesheets, but a copy in your
			app looks for the plugin among your app's packages.
		</p>

		<p>You can import each library stylesheet on its own:</p>

		<table>
			<caption class="sr-only">Library stylesheets and their contents</caption>
			<thead>
				<tr>
					<th scope="col">Import path</th>
					<th scope="col">What it contains</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="stylesheet in stylesheets" :key="stylesheet.file">
					<th scope="row">
						<code>{{ stylesheet.importPath }}</code>
					</th>
					<td>{{ stylesheet.description }}</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<script setup>
/**
 * Explains the stylesheets and tokens used to theme components.
 */
import useTitle from "@/docs/composables/use-title/use-title";

// The page title setter shared by the docs app.
const { setTitle } = useTitle();

setTitle("Theming");

// The example that imports the library styles and scans their source.
const sourceExample = `@import "@lewishowles/components/styles";`;

// The example that changes one colour scale value.
const overrideExample = `:root {
	--primary-500: oklch(0.6 0.2 250);
}`;

// The example that shows the primary button's solid fill instead of a gradient.
const gradientOffExample = `:root {
	--primary-gradient: none;
	--primary-gradient-hover: none;
	--primary-gradient-active: none;
}`;

// The example that applies dark mode to the page.
const darkModeExample = `<html class="dark">`;
// The import that loads the fonts alongside separate library stylesheets.
const fontStylesExample = `@import "@lewishowles/components/styles/font";`;

// The example that changes both font stacks to fonts supplied by the app.
const fontExample = `@theme {
	--font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
	--font-mono: "Fira Code", ui-monospace, monospace;
}`;

// The example that changes the quick duration and the ease-out curve.
const motionExample = `@theme {
	--duration-quick: 180ms;
	--ease-out: cubic-bezier(0, 0.7, 0.2, 1);
}`;

// The example that switches off every button and elevation shadow.
const shadowOffExample = `:root {
	--elevation-shadow: 0 0 #0000;
	--elevation-shadow-hover: 0 0 #0000;
	--elevation-shadow-raised: 0 0 #0000;
	--button-highlight: 0 0 #0000;
	--primary-glow: 0 0 #0000;
	--primary-glow-hover: 0 0 #0000;
	--danger-glow: 0 0 #0000;
	--danger-glow-hover: 0 0 #0000;
}`;

// The command that copies the button stylesheet for editing.
const copyCliExample = `npx @lewishowles/components stylesheet copy buttons`;

// The app's entry stylesheet after forking the button stylesheet, with every
// other library stylesheet imported from the package.
const forkEntryExample = `@import "tailwindcss";
@import "@lewishowles/components/source";
@import "@lewishowles/components/styles/theme";
@import "@lewishowles/components/styles/font";
@import "@lewishowles/components/styles/base";
@import "./assets/css/buttons.css";
@import "@lewishowles/components/styles/typography";
@import "@lewishowles/components/styles/form";
@import "@lewishowles/components/styles/animation";
@import "@lewishowles/components/styles/components";`;

// The library's stylesheets, so you can fork one sheet and keep the rest.
const stylesheets = [
	{
		file: "main.css",
		importPath: "@lewishowles/components/styles/main",
		description:
			"Baseline styles, pulling in Tailwind, the default fonts, all partials, and base styles.",
	},
	{
		file: "theme.css",
		importPath: "@lewishowles/components/styles/theme",
		description: "Colour scales and semantic tokens.",
	},
	{
		file: "font.css",
		importPath: "@lewishowles/components/styles/font",
		description: "Loads Allo and Geist Mono, the default fonts. Included in main.css.",
	},
	{
		file: "base.css",
		importPath: "@lewishowles/components/styles/base",
		description:
			"Default element styles, the dark-mode variant, and the tailwindcss-hocus plugin. Included in main.css.",
	},
	{
		file: "buttons.css",
		importPath: "@lewishowles/components/styles/buttons",
		description: "Buttons and variants.",
	},
	{
		file: "typography.css",
		importPath: "@lewishowles/components/styles/typography",
		description: "Heading utilities from heading-1 to heading-5.",
	},
	{
		file: "form.css",
		importPath: "@lewishowles/components/styles/form",
		description: "Form control styling.",
	},
	{
		file: "animation.css",
		importPath: "@lewishowles/components/styles/animation",
		description: "Keyframes and animation helpers.",
	},
	{
		file: "components.css",
		importPath: "@lewishowles/components/styles/components",
		description: "Component-specific CSS that Tailwind utilities can't express.",
	},
];
</script>
