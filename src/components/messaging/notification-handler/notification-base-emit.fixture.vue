<template>
	<notification-base v-bind="$attrs" @notification:read="onRead">
		<template v-if="$slots['mark-read-label']" #mark-read-label>
			<slot name="mark-read-label" />
		</template>
		<template v-if="$slots['view-more-label']" #view-more-label>
			<slot name="view-more-label" />
		</template>
	</notification-base>

	<div data-test="notification-base-emitted-read" :data-notification-id="emittedId ?? ''" />
</template>

<script setup>
/**
 * Exposes the notification read event for browser tests.
 */
import NotificationBase from "./fragments/notification-base/notification-base.vue";
import { ref } from "vue";

defineOptions({ inheritAttrs: false });

// The last notification ID emitted for test assertions.
const emittedId = ref(null);

/**
 * Record the notification ID emitted by the read action.
 *
 * @param  {string}  id
 *     The notification ID to expose to the test.
 */
function onRead(id) {
	emittedId.value = id;
}
</script>
