import { createRouter, createWebHistory } from "vue-router";

// Docs pages with fixed paths. The generated routes below skip these pages.
const baseRoutes = [
	{
		path: "/",
		name: "home",
		/**
		 * @returns  {Promise<object>}
		 *     The home page component.
		 */
		component: () => import("@/docs/views/page-home/page-home.vue"),
	},
	{
		path: "/getting-started",
		name: "getting-started",
		/**
		 * @returns  {Promise<object>}
		 *     The getting started page component.
		 */
		component: () => import("@/docs/views/page-getting-started/page-getting-started.vue"),
	},
	{
		path: "/styling-hooks",
		name: "styling-hooks",
		/**
		 * @returns  {Promise<object>}
		 *     The styling hooks page component.
		 */
		component: () => import("@/docs/views/page-styling-hooks/page-styling-hooks.vue"),
	},
	{
		path: "/theming",
		name: "theming",
		/**
		 * @returns  {Promise<object>}
		 *     The theming page component.
		 */
		component: () => import("@/docs/views/page-theming/page-theming.vue"),
	},
	{
		path: "/stylesheet-utilities",
		name: "stylesheet-utilities",
		/**
		 * @returns  {Promise<object>}
		 *     The stylesheet utilities page component.
		 */
		component: () => import("@/docs/views/page-stylesheet-utilities/page-stylesheet-utilities.vue"),
	},
];

// We want to auto-generate routes from our available views.
const views = import.meta.glob("@/docs/views/**/page-*.vue");

// For each view, if it's in a category folder, such as "information", we
// include that in the route. Otherwise, we only include the name of the route.
const routes = Object.keys(views).reduce((routes, path) => {
	// If this is one of our named routes above, skip adding it again.
	if (baseRoutes.some((route) => path.includes(`page-${route.name}`))) {
		return routes;
	}

	// The folders and file name in the view's path.
	const parts = path.split("/");
	// Since "page" is a convention for components and unnecessary in routes, we
	// remove it from the paths and route names.
	const name = parts.pop().replace("page-", "").replace(".vue", "").toLowerCase();
	// Docs pages in a category folder, such as composables, include that
	// category in the route.
	const isInSubFolder = parts.length > 4;
	// The category segment sits just before the page directory.
	const category = isInSubFolder ? parts[parts.length - 2] : null;

	routes.push({
		path: isInSubFolder ? `/${category}/${name}` : `/${name}`,
		name: name,
		component: views[path],
	});

	return routes;
}, []);

// The docs router combines fixed pages with the generated docs pages.
const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [...baseRoutes, ...routes],
	/**
	 * Restore a saved scroll position or move to the requested section.
	 *
	 * @param  {object}  to
	 *     The destination route.
	 * @param  {object}  from
	 *     The route being left.
	 * @param  {object | null}  savedPosition
	 *     The browser's saved scroll position, when available.
	 *
	 * @returns  {object}
	 *     The position or section to scroll to.
	 */
	scrollBehavior(to, from, savedPosition) {
		if (to.hash) {
			return { el: to.hash };
		}

		if (savedPosition) {
			return savedPosition;
		}

		return { top: 0 };
	},
});

export default router;
