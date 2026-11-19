<template>
	<div class="prose *:animate-fade-in *:stagger">
		<h1>Theming</h1>

		<p>
			The library is themed with CSS variables, allowing you to re-colour everything from your own
			stylesheet. There are two layers to the system, and most of the time you'll only need to touch
			the first.
		</p>

		<h2>The two layers</h2>

		<p>
			The first layer is a set of named colour scales. The five scales; primary, danger, warning,
			success, and info; each run from
			<code>50</code>
			(the lightest shade) to
			<code>950</code>
			(the darkest). This is where colour actually lives, and it's the layer you override if you
			need to.
		</p>

		<p>
			The second layer is the semantic tokens. Rather than asking for "purple 800", components ask
			for "the primary fill" or "normal body text". Each token picks a sensible shade from the
			scales, and it picks the right shade for light or dark mode.
		</p>

		<h2>Using the stylesheets</h2>

		<p>
			The styles are built with Tailwind, so your project needs Tailwind (version 4) as well. Import
			the library styles so component CSS and generated utility classes are available in your
			Tailwind entry stylesheet.
			<strong>At its simplest, with no custom CSS, this is all you need</strong>
			:
		</p>

		<code-block :code="sourceExample" />

		<h2>Customisation layers</h2>

		<p>When using the stylesheets, there are three levels of customisation available.</p>

		<h3>Colour</h3>

		<p>
			Set the scale variables you care about in your own
			<code>:root</code>
			, after the library import. Your values will override the defaults:
		</p>

		<code-block :code="overrideExample" />

		<p>
			That re-points everything built on
			<code>--primary-500</code>
			. To shift the whole palette, override the shades your brand relies on; the colour scales
			section below lists every variable.
		</p>

		<h3>Component classes</h3>

		<p>
			Some components expose
			<code>*Classes</code>
			props that are merged into their own base styles. Set them as global defaults with
			<code>extendComponent</code>
			and the entire app re-styles without touching CSS.
		</p>

		<h3>Typography</h3>

		<p>
			Components use two font stacks, both set as Tailwind theme variables in
			<code>theme.css</code>
			. Override either in your own
			<code>@theme</code>
			block after importing the library styles:
		</p>

		<code-block :code="fontExample" />

		<p>
			<code>--font-sans</code>
			drives body text and UI elements;
			<code>--font-mono</code>
			drives code and monospace contexts. Both fall back through system fonts, so overriding just
			the first entry is usually enough.
		</p>

		<p>
			Headings use a sharper version of Allo than body text: they set its
			<code>ROND</code>
			roundness axis to 20 instead of the default 50.
		</p>

		<p>
			To use the default fonts in your app, install the
			<code>allo-font</code>
			and
			<code>@fontsource-variable/geist-mono</code>
			packages. Import
			<code>allo-font</code>
			for Allo, and
			<code>@fontsource-variable/geist-mono/wght.css</code>
			and
			<code>@fontsource-variable/geist-mono/wght-italic.css</code>
			for Geist Mono.
		</p>

		<h3>Motion</h3>

		<p>
			Use
			<code>--duration-quick</code>
			for interactive states,
			<code>--duration-standard</code>
			for entrances and reveals, and
			<code>--duration-exit</code>
			for exits. The defaults are 150ms, 250ms, and 150ms respectively.
		</p>

		<p>
			<code>--ease-out</code>
			controls transitions, and
			<code>--ease-in-out</code>
			controls fade animations. Override them in your own
			<code>@theme</code>
			block after importing the library styles.
		</p>

		<h3>Shadow</h3>

		<p>
			A soft shadow sits alongside the border on elements that need a little depth, such as form
			fields and buttons. Add
			<code>shadow-elevation</code>
			for the resting shadow,
			<code>shadow-elevation-hover</code>
			for a slightly stronger one on hover, and
			<code>shadow-elevation-raised</code>
			for elements that should stand out further. In light mode these match the sizes of Tailwind's
			<code>shadow-sm</code>
			,
			<code>shadow-md</code>
			and
			<code>shadow-lg</code>
			. Primary and danger buttons tint their shadows with their own colour, set by
			<code>--elevation-shadow-primary</code>
			and
			<code>--elevation-shadow-danger</code>
			and their
			<code>-raised</code>
			versions for hover. In hand-written CSS, use
			<code>var(--elevation-shadow)</code>
			instead of the class. Dark mode has no shadow because the border already marks the edge.
		</p>

		<p>
			To switch off every shadow, set all seven shadow tokens to
			<code>0 0 #0000</code>
			in your own
			<code>:root</code>
			, after the library import:
		</p>

		<code-block :code="shadowOffExample" />

		<p>
			Use that value rather than
			<code>none</code>
			, because the tokens also sit inside longer shadow lists, such as the focus ring on muted
			buttons, and
			<code>none</code>
			would remove the whole list.
		</p>

		<h3>Fork a stylesheet</h3>

		<p>
			For deep structural changes, such as button shapes, form control sizing, or border radii, copy
			the relevant stylesheet into your project and edit it. Import your copy instead of (or after)
			the library's version. Each stylesheet is independently importable:
		</p>

		<dl>
			<div v-for="stylesheet in stylesheets" :key="stylesheet.file">
				<dt>{{ stylesheet.importPath }}</dt>
				<dd>{{ stylesheet.description }}</dd>
			</div>
		</dl>

		<p>To copy a stylesheet into your project at the correct version, use the CLI:</p>

		<code-block :code="copyCliExample" />

		<h2>Colour scales</h2>

		<p>
			Every family follows the same pattern:
			<code>--{name}-50</code>
			through
			<code>--{name}-950</code>
			. The defaults map to a Tailwind palette.
		</p>

		<table>
			<thead>
				<tr>
					<th>Family</th>
					<th>Variables</th>
					<th>Default palette</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>Primary</td>
					<td>
						<code>--primary-50</code>
						…
						<code>--primary-950</code>
					</td>
					<td>Purple</td>
				</tr>
				<tr>
					<td>Danger</td>
					<td>
						<code>--danger-50</code>
						…
						<code>--danger-950</code>
					</td>
					<td>Red</td>
				</tr>
				<tr>
					<td>Warning</td>
					<td>
						<code>--warning-50</code>
						…
						<code>--warning-950</code>
					</td>
					<td>Yellow</td>
				</tr>
				<tr>
					<td>Success</td>
					<td>
						<code>--success-50</code>
						…
						<code>--success-950</code>
					</td>
					<td>Green</td>
				</tr>
				<tr>
					<td>Info</td>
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
			Each intent (primary, danger, warning, success, info) gives you five roles. Reach for the
			utility rather than a raw shade wherever you can, because the utility keeps light and dark
			mode correct without any extra work from you.
		</p>

		<table>
			<thead>
				<tr>
					<th>Role</th>
					<th>Utility</th>
					<th>What it's for</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>Fill</td>
					<td><code>bg-primary</code></td>
					<td>A solid background, such as a primary button or a danger banner</td>
				</tr>
				<tr>
					<td>Text</td>
					<td><code>text-primary</code></td>
					<td>Coloured text and icons</td>
				</tr>
				<tr>
					<td>Border</td>
					<td><code>border-primary</code></td>
					<td>A border that matches the text shade</td>
				</tr>
				<tr>
					<td>Subtle</td>
					<td><code>bg-primary-subtle</code></td>
					<td>A soft tint behind content, like a quiet alert</td>
				</tr>
				<tr>
					<td>Foreground</td>
					<td><code>text-primary-foreground</code></td>
					<td>Text that sits on top of a fill, kept readable</td>
				</tr>
			</tbody>
		</table>

		<p>
			Swap
			<code>primary</code>
			for any intent to get the same five utilities. Behind each one is a meaningful shade, which
			changes between light and dark mode:
		</p>

		<table>
			<thead>
				<tr>
					<th>Intent</th>
					<th>Fill (light → dark)</th>
					<th>Text (light → dark)</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>Primary</td>
					<td>800 → 500 dimmed towards the surface</td>
					<td>800 → 200</td>
				</tr>
				<tr>
					<td>Danger</td>
					<td>700 → 500 dimmed towards the surface</td>
					<td>800 → 200</td>
				</tr>
				<tr>
					<td>Warning</td>
					<td>300 → 500 dimmed towards the surface</td>
					<td>800 → 200</td>
				</tr>
				<tr>
					<td>Success</td>
					<td>600 → 500 dimmed towards the surface</td>
					<td>800 → 200</td>
				</tr>
				<tr>
					<td>Info</td>
					<td>600 → 500 dimmed towards the surface</td>
					<td>800 → 200</td>
				</tr>
			</tbody>
		</table>

		<p>
			The subtle wash uses the
			<code>50</code>
			shade in light mode and a 10% tint of the
			<code>500</code>
			shade mixed into the surface in dark mode. The matching subtle border utility, such as
			<code>border-primary-subtle</code>
			, derives from that background and mixes in the intent's
			<code>500</code>
			shade at 35%. The foreground is white, except on the light warning fill, where it's near-black
			so the text stays legible.
		</p>

		<h2>Neutral tokens</h2>

		<p>
			Surfaces, body text, borders, and control states that aren't tied to an intent have their own
			colour tokens. Surface, text, and border utilities are available anywhere Tailwind expects a
			colour, including backgrounds, text, borders, dividers, rings, and outlines. Control tokens
			provide matching values for component states. In the dark column,
			<code>a + b/N%</code>
			means
			<code>a</code>
			mixed towards
			<code>b</code>
			by N% in oklab:
		</p>

		<table>
			<thead>
				<tr>
					<th>Utility or token</th>
					<th>Role</th>
					<th>Light</th>
					<th>Dark</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td><code>bg-surface</code></td>
					<td>Page and card background</td>
					<td><code>white</code></td>
					<td><code>surface-subtle + white/4%</code></td>
				</tr>
				<tr>
					<td><code>bg-surface-subtle</code></td>
					<td>A slightly raised panel</td>
					<td><code>grey-50</code></td>
					<td><code>grey-950 + primary-500/10%</code></td>
				</tr>
				<tr>
					<td><code>bg-surface-sunken</code></td>
					<td>A recessed well</td>
					<td><code>grey-100</code></td>
					<td><code>surface-subtle + grey-950/24%</code></td>
				</tr>
				<tr>
					<td><code>bg-surface-elevated</code></td>
					<td>A raised panel above the page surface</td>
					<td><code>white</code></td>
					<td><code>surface-subtle + white/12%</code></td>
				</tr>
				<tr>
					<td><code>text-content</code></td>
					<td>Body text</td>
					<td><code>grey-600</code></td>
					<td><code>grey-300</code></td>
				</tr>
				<tr>
					<td><code>text-content-strong</code></td>
					<td>Headings and emphasis</td>
					<td><code>grey-950</code></td>
					<td><code>white</code></td>
				</tr>
				<tr>
					<td><code>text-content-muted</code></td>
					<td>Secondary text</td>
					<td><code>grey-500</code></td>
					<td><code>grey-400</code></td>
				</tr>
				<tr>
					<td>
						<code>border-border</code>
						,
						<code>divide-border</code>
					</td>
					<td>Default border and divider colour</td>
					<td><code>grey-200</code></td>
					<td><code>surface-subtle + white/20%</code></td>
				</tr>
				<tr>
					<td>
						<code>border-border-strong</code>
						,
						<code>divide-border-strong</code>
					</td>
					<td>A stronger border and divider colour</td>
					<td><code>grey-300</code></td>
					<td><code>surface-subtle + white/24.65%</code></td>
				</tr>
				<tr>
					<td><code>--control-content-muted</code></td>
					<td>The muted content step for component states</td>
					<td><code>content-muted</code></td>
					<td><code>content-muted</code></td>
				</tr>
				<tr>
					<td><code>--control-surface-elevated</code></td>
					<td>The elevated surface step for component states</td>
					<td><code>surface-elevated</code></td>
					<td><code>surface-elevated</code></td>
				</tr>
				<tr>
					<td><code>--control-surface-subtle</code></td>
					<td>The subtle surface step for component states</td>
					<td><code>surface-subtle</code></td>
					<td><code>surface-subtle</code></td>
				</tr>
				<tr>
					<td><code>--control-surface-sunken</code></td>
					<td>The sunken surface step for component states</td>
					<td><code>surface-sunken</code></td>
					<td><code>surface-sunken</code></td>
				</tr>
			</tbody>
		</table>

		<h2>Numbered shades and roles are different things</h2>

		<p>Two utilities look alike but aren't the same thing:</p>

		<p>
			<code>bg-primary-500</code>
			is one specific step on the scale. The scale steps are available wherever Tailwind expects a
			colour: backgrounds, text, borders, dividers, rings, and outlines. Reach for these when you
			need an exact shade.
		</p>

		<p>
			<code>bg-primary</code>
			is a role. It already holds the right shade for the job and swaps itself between light and
			dark mode. Use roles for almost everything, and drop down to a numbered shade only when a role
			doesn't cover what you need.
		</p>

		<h2>Dark mode</h2>

		<p>
			Dark mode is class-based, and it works the way it always has. Add the
			<code>dark</code>
			class to a parent element (usually
			<code>&lt;html&gt;</code>
			) and every semantic token flips to its dark value. There's nothing to restyle. The tokens
			carry the dark appearance themselves.
		</p>

		<code-block :code="darkModeExample" />

		<p>
			If you re-theme a scale, dark mode keeps working. The dark values read from the same scales
			you override, so your brand colour follows through into both modes.
		</p>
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

// The library's shipped stylesheets, each independently importable for
// fork-one customisation.
const stylesheets = [
	{
		file: "main.css",
		importPath: "@lewishowles/components/styles/main",
		description: "Baseline styles, pulling in Tailwind, all partials, and base styles.",
	},
	{
		file: "theme.css",
		importPath: "@lewishowles/components/styles/theme",
		description: "Colour scales and semantic tokens.",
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

// An example for overriding font stacks.
const fontExample = `@theme {
	--font-sans: "Allo", ui-sans-serif, system-ui, sans-serif;
	--font-mono: "Geist Mono Variable", ui-monospace, monospace;
}`;

// An example for overriding a token.
const overrideExample = `:root {
	--primary-500: oklch(0.6 0.2 250);
}`;

// An example for switching off every elevation shadow.
const shadowOffExample = `:root {
	--elevation-shadow: 0 0 #0000;
	--elevation-shadow-hover: 0 0 #0000;
	--elevation-shadow-raised: 0 0 #0000;
	--elevation-shadow-primary: 0 0 #0000;
	--elevation-shadow-primary-raised: 0 0 #0000;
	--elevation-shadow-danger: 0 0 #0000;
	--elevation-shadow-danger-raised: 0 0 #0000;
}`;

// The example code to add Components styles and source scanning.
const sourceExample = `@import "@lewishowles/components/styles";`;
// The CLI command that copies a stylesheet into your project for editing.
const copyCliExample = `npx @lewishowles/components stylesheet copy buttons`;
// An example of how to trigger dark mode.
const darkModeExample = `<html class="dark">`;
</script>
