<template>
	<div class="prose *:animate-fade-in *:stagger">
		<h1>Stylesheet utilities</h1>

		<p>
			These classes style headings and buttons, or add motion to content. Add them to elements in
			your templates after importing the library styles.
		</p>

		<h2>Importing</h2>

		<p>
			Import all library styles in your Tailwind entry stylesheet, the same import shown in the
			<router-link v-bind="{ to: { name: 'getting-started' } }">Getting started</router-link>
			guide:
		</p>
		<code-block :code="allStylesExample" />

		<p>
			If your project already loads Tailwind and the library's theme, you can import one partial.
			For example, the heading utilities live in
			<code>typography.css</code>
			:
		</p>
		<code-block :code="typographyExample" />

		<h2>Headings</h2>

		<p>
			Use
			<code>heading-1</code>
			through
			<code>heading-5</code>
			on the heading level that fits your content. The class controls appearance; choose the HTML
			heading level from the page structure. All five use the strong text colour, which follows the
			active theme, and balanced line wrapping. The larger sizes use tighter letter spacing.
		</p>

		<div class="not-prose border-border space-y-6 rounded-lg border p-6">
			<div>
				<code>heading-1</code>
				<div class="heading-1">Page title</div>
				<p class="text-content-muted text-sm">A page title. It grows on large screens.</p>
			</div>
			<div>
				<code>heading-2</code>
				<div class="heading-2">Main page section</div>
				<p class="text-content-muted text-sm">A main section or page subtitle.</p>
			</div>
			<div>
				<code>heading-3</code>
				<div class="heading-3">Card or form section</div>
				<p class="text-content-muted text-sm">A section within a card or form.</p>
			</div>
			<div>
				<code>heading-4</code>
				<div class="heading-4">Small group</div>
				<p class="text-content-muted text-sm">A small group within a section.</p>
			</div>
			<div>
				<code>heading-5</code>
				<div class="heading-5">Smallest heading</div>
				<p class="text-content-muted text-sm">Body size with a heavier weight.</p>
			</div>
		</div>

		<h2>Buttons</h2>

		<p>
			Use these classes on a plain
			<code>button</code>
			element. The toggle style responds to
			<code>aria-pressed</code>
			; keep that attribute in sync with the button's state.
		</p>

		<div class="not-prose border-border flex flex-wrap items-center gap-4 rounded-lg border p-6">
			<button class="button--primary" type="button">Primary</button>
			<button class="button--muted" type="button">Muted</button>
			<button
				class="button--toggle"
				type="button"
				v-bind="{ 'aria-pressed': togglePressed }"
				@click="togglePressed = !togglePressed"
			>
				Toggle
			</button>
			<button class="button--ghost" type="button">Ghost</button>
			<button class="button--danger" type="button">Danger</button>
		</div>

		<p>
			Add
			<code>button--disabled</code>
			to a disabled button for its muted appearance. Keep the native
			<code>disabled</code>
			attribute so the control cannot be activated. The class also keeps an icon-only button at its
			full size when its label is visually hidden with
			<code>data-part="label"</code>
			and
			<code>sr-only</code>
			.
		</p>

		<h2>Animation</h2>

		<p>
			The animation classes run when the user has not requested reduced motion. When reduced motion
			is requested, content appears straight away, without animation or delay.
		</p>

		<h3>Fade in once</h3>

		<p>
			<code>animate-fade-in</code>
			fades an element in when it appears. Add
			<code>-up</code>
			,
			<code>-right</code>
			,
			<code>-down</code>
			, or
			<code>-left</code>
			for a short movement from that direction. These animations finish in their visible state.
		</p>
		<code-block :code="fadeExample" />

		<h3>Reveal changing content</h3>

		<p>
			<code>reveal-fade</code>
			fades content as it appears and hides it when its
			<code>data-state</code>
			becomes
			<code>closed</code>
			. It also works with dialogs and content inside a
			<code>details</code>
			element.
			<code>reveal-fade-up</code>
			and
			<code>reveal-fade-down</code>
			add a short movement when content appears. Apply the class to the revealed content, not a
			<code>details</code>
			summary.
		</p>

		<h3>Timing and sequence</h3>

		<p>
			<code>stagger</code>
			delays each sibling's animation or transition by 50 ms per position;
			<code>stagger-micro</code>
			uses 10 ms. Use
			<code>stagger-3</code>
			, for example, to set a fixed 150 ms delay in hand-written markup. In a loop, use
			<code>stagger</code>
			and set
			<code>--stagger-index</code>
			instead of building class names at runtime.
			<code>animate-fast</code>
			shortens fade and reveal durations.
		</p>
		<code-block :code="staggerExample" />

		<p>
			<code>delay</code>
			and
			<code>delay-micro</code>
			are deprecated aliases. Use
			<code>stagger</code>
			and
			<code>stagger-micro</code>
			for new work.
		</p>

		<h3>Indeterminate progress</h3>

		<p>
			<code>animate-progress-indeterminate</code>
			moves a progress indicator from side to side continuously. Apply it to the moving indicator
			inside a progress track.
		</p>
	</div>
</template>

<script setup>
/**
 * Shows the heading, button, and animation utilities shipped with the library.
 */
import { ref } from "vue";
import useTitle from "@/docs/composables/use-title/use-title";

// The page title setter shared by the docs app.
const { setTitle } = useTitle();

setTitle("Stylesheet utilities");

// Whether the toggle button example is pressed, so it can show both states.
const togglePressed = ref(false);
// The full library stylesheet import, matching Getting started.
const allStylesExample = `@import "@lewishowles/components/styles";`;
// An example importing only the heading utilities.
const typographyExample = `@import "@lewishowles/components/styles/typography";`;
// An example of a directional fade animation.
const fadeExample = `<div class="animate-fade-in-up">Welcome</div>`;

// An example of a staggered list animation.
const staggerExample = `<li class="animate-fade-in stagger">First item</li>
<li class="animate-fade-in stagger">Second item</li>
<li class="animate-fade-in stagger">Third item</li>`;
</script>
