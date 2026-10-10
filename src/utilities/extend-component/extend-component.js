import { h, mergeProps, ref } from "vue";

/**
 * Create a wrapper around an existing component that forwards all props,
 * attributes, slots, v-model bindings, and exposed methods automatically, while
 * allowing default props and slots to be provided.
 *
 * @param  {object}  baseComponent
 *     The component to extend.
 * @param  {object}  [options]
 *     The optional name, props, and slots for the wrapper.
 * @param  {string}  options.name
 *     An optional name for the resulting component.
 * @param  {object}  options.props
 *     Default props to apply, overridable by the caller.
 * @param  {object}  options.slots
 *     Default slots, as render functions, overridable by the caller.
 *
 * @returns  {object}
 *     The component that wraps the base component.
 */
export function extendComponent(baseComponent, { name, props = {}, slots = {} } = {}) {
	return {
		name: name ?? `extended-${baseComponent.name ?? "component"}`,
		inheritAttrs: false,

		/**
		 * Forward caller attributes, slots, and exposed methods to the base
		 * component.
		 *
		 * @param  {object}  _props
		 *     Unused, since the wrapper declares no props and passes everything
		 *     on as attributes.
		 * @param  {object}  context
		 *     Vue's setup context.
		 * @param  {object}  context.attrs
		 *     Attributes passed to the wrapper.
		 * @param  {object}  context.slots
		 *     Slots passed to the wrapper.
		 * @param  {Function}  context.expose
		 *     The function used to expose the inner component's methods.
		 *
		 * @returns  {Function}
		 *     The wrapper's render function.
		 */
		setup(_props, { attrs, slots: callerSlots, expose }) {
			// A reference to the extended component instance, allowing us to
			// re-expose its public API.
			const inner = ref(null);

			// Forward whatever the base component exposes. We use a Proxy
			// because `expose` needs to be called during `setup`, but the inner
			// component doesn't exist yet. The Proxy allows us to fetch from
			// the inner component when requested, not right now.
			expose(
				new Proxy(
					{},
					{
						/**
						 * @param  {object}  _target
						 *     The unused proxy target.
						 * @param  {string}  key
						 *     The requested property key.
						 *
						 * @returns  {unknown}
						 *     The exposed value for this key.
						 */
						get: (_target, key) => inner.value?.[key],
						/**
						 * @param  {object}  _target
						 *     The unused proxy target.
						 * @param  {string}  key
						 *     The property key to check.
						 *
						 * @returns  {boolean}
						 *     Whether the inner component exposes this key.
						 */
						has: (_target, key) => inner.value !== null && key in inner.value,
					},
				),
			);

			// Caller attributes override default props (mergeProps also merges
			// class and style, and concatenates event handlers), and caller
			// slots override default slots.
			return () =>
				h(baseComponent, mergeProps(props, attrs, { ref: inner }), { ...slots, ...callerSlots });
		},
	};
}
