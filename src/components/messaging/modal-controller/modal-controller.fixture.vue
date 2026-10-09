<script setup>
/**
 * Opens two modals in sequence so browser tests can check the inert attribute
 * and focus restoration when the top modal closes.
 */
import { defineComponent, h, markRaw } from "vue";
import { useModalDialog } from "@/composables/use-modal-dialog/use-modal-dialog";

import ModalController from "./modal-controller.vue";
import ModalDialog from "@/components/messaging/modal-dialog/modal-dialog.vue";

// The modal actions used to set up and reset this fixture.
const { openModal, _clearModals } = useModalDialog();

/* eslint-disable vue/one-component-per-file */

// The second dialog used to check stacked modal behaviour.
const SecondModal = markRaw(
	defineComponent({
		name: "SecondModal",
		props: {
			inert: {
				type: Boolean,
				default: false,
			},
			onClose: {
				type: Function,
				default: null,
			},
		},
		/**
		 * Render the second dialog with the stack's close and inert state.
		 *
		 * @param  {object}  props
		 *     The modal state supplied by the controller.
		 *
		 * @returns  {Function}
		 *     The second dialog's render function.
		 */
		setup(props) {
			return () =>
				h(
					ModalDialog,
					{ inert: props.inert, "onDialog:close": props.onClose },
					{
						/**
						 * Return the title shown by the second dialog.
						 *
						 * @returns  {string}
						 *     The second dialog title.
						 */
						title: () => "Second modal",
						/**
						 * Return the second dialog's content and close action.
						 *
						 * @returns  {object[]}
						 *     The second dialog's content and close button.
						 */
						default: () => [
							h("p", { "data-test": "stacking-test-second-content" }, "Second modal"),
							h(
								"ui-button",
								{
									"data-test": "stacking-test-close-second",
									onClick: props.onClose,
								},
								"Close second",
							),
						],
					},
				);
		},
	}),
);

// The first dialog that opens the stacked second dialog.
const FirstModal = markRaw(
	defineComponent({
		name: "FirstModal",
		props: {
			inert: {
				type: Boolean,
				default: false,
			},
			onClose: {
				type: Function,
				default: null,
			},
		},
		/**
		 * Render the first dialog with a control that opens the second.
		 *
		 * @param  {object}  props
		 *     The modal state supplied by the controller.
		 *
		 * @returns  {Function}
		 *     The first dialog's render function.
		 */
		setup(props) {
			// The action that opens the second modal from the first.
			const { openModal } = useModalDialog();

			/**
			 * Open the second dialog above the first.
			 */
			function openSecondModal() {
				openModal(SecondModal);
			}

			return () =>
				h(
					ModalDialog,
					{ inert: props.inert, "onDialog:close": props.onClose },
					{
						/**
						 * Return the title shown by the first dialog.
						 *
						 * @returns  {string}
						 *     The first dialog title.
						 */
						title: () => "First modal",
						/**
						 * Return the first dialog's content and open action.
						 *
						 * @returns  {object[]}
						 *     The content and open button for the first dialog.
						 */
						default: () => [
							h("p", { "data-test": "stacking-test-first-content" }, "First modal"),
							h(
								"ui-button",
								{
									"data-test": "stacking-test-open-second",
									onClick: openSecondModal,
								},
								"Open second modal",
							),
						],
					},
				);
		},
	}),
);

_clearModals();

/**
 * Open the first dialog to begin the stacking test.
 */
function openFirstModal() {
	openModal(FirstModal);
}
</script>

<template>
	<div>
		<ui-button data-test="stacking-test-open-first" @click="openFirstModal">
			Open first modal
		</ui-button>

		<modal-controller />
	</div>
</template>
