<template>
	<div class="max-w-lg">
		<data-table
			v-model="selectedOrders"
			v-bind="{ columns, data: orders, rowLink: getOrderLink }"
			enable-selection
		>
			<template #row-card="{ row }">
				<div>
					<p class="text-content-strong font-semibold">Order {{ row.number }}</p>
					<p>{{ row.customer }}</p>
					<p>{{ row.status }} · {{ row.total }}</p>
					<p>Placed {{ row.placed }}</p>

					<span class="link mt-2 inline-block" aria-hidden="true">
						View order {{ row.number }} →
					</span>
				</div>
			</template>

			<template #row-link-label="{ row }">View order {{ row.number }}</template>

			<template #actions="{ row }">
				<link-tag v-bind="{ href: getOrderLink(row) }">View order {{ row.number }}</link-tag>
			</template>
		</data-table>
	</div>
</template>

<script setup>
/**
 * Shows a selectable order list with custom narrow cards and row links.
 */
import { ref } from "vue";

// The wide table's columns. The actions slot adds its column after these, so
// the view link comes last.
const columns = {
	number: { label: "Order", primary: true },
	customer: { label: "Customer" },
	status: { label: "Status" },
	total: { label: "Total" },
	placed: { label: "Placed" },
};

// Sample orders, each with its own id so selection can tell the rows apart.
const orders = [
	{
		id: 1,
		number: "1042",
		customer: "Ada Lovelace",
		status: "Preparing",
		total: "£48.00",
		placed: "12 October",
	},
	{
		id: 2,
		number: "1043",
		customer: "Grace Hopper",
		status: "Dispatched",
		total: "£72.00",
		placed: "13 October",
	},
	{
		id: 3,
		number: "1044",
		customer: "Katherine Johnson",
		status: "Delivered",
		total: "£36.00",
		placed: "14 October",
	},
];

// The orders selected with the table's checkboxes.
const selectedOrders = ref([]);

/**
 * Returns a fragment link for an order, so the example's links stay on the docs
 * page.
 *
 * @param  {object}  row
 *     The raw order row.
 *
 * @returns  {string}
 *     A fragment URL for the order.
 */
function getOrderLink(row) {
	return `#order-${row.id}`;
}
</script>
