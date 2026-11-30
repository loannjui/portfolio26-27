import { createRouter, createWebHistory } from "vue-router";

import HomeView from "../views/HomeView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      meta: { title: "Home" },
      component: HomeView,
    },
    {
      path: "/about",
      name: "about",
      meta: { title: "About" },
      component: () => import("../views/AboutView.vue"),
    },
    {
      path: "/projects",
      name: "projects",
      meta: { title: "Projects" },
      component: () => import("../views/ProjectsView.vue"),
    },
    {
      path: "/projects/:slug",
      name: "project",
      component: () => import("../views/ProjectView.vue"),
    },
    {
      path: "/contact",
      name: "contact",
      meta: { title: "Contact" },
      component: () => import("../views/ContactView.vue"),
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      meta: { title: "Page not found" },
      component: () => import("../views/NotFoundView.vue"),
    },
  ],
});

export const SITE_TITLE = "Loann Juillerat";

export function setPageTitle(title) {
  document.title = title ? `${title} - ${SITE_TITLE}` : SITE_TITLE;
}

// Pages without a static title (a project) set it themselves once loaded
router.afterEach((to) => {
  if (to.meta.title) setPageTitle(to.meta.title);
});

export default router;
