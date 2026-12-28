import { createRouter, createWebHistory } from "vue-router";
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  browserLang,
  getStoredLang,
  localePath,
  setLang,
  storeLang,
  t,
} from "../i18n/index.js";

import HomeView from "../views/HomeView.vue";

// Optional language prefix: "/projects" is English, "/fr/projects" is French.
// The default language never gets a prefix.
const LANG = `/:lang(${LANGUAGES.filter((code) => code !== DEFAULT_LANGUAGE).join("|")})?`;

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: `${LANG}`,
      name: "home",
      meta: { titleKey: "page.home" },
      component: HomeView,
    },
    {
      path: `${LANG}/about`,
      name: "about",
      meta: { titleKey: "page.about" },
      component: () => import("../views/AboutView.vue"),
    },
    {
      path: `${LANG}/projects`,
      name: "projects",
      meta: { titleKey: "page.projects" },
      component: () => import("../views/ProjectsView.vue"),
    },
    {
      path: `${LANG}/projects/:slug`,
      name: "project",
      component: () => import("../views/ProjectView.vue"),
    },
    {
      path: `${LANG}/contact`,
      name: "contact",
      meta: { titleKey: "page.contact" },
      component: () => import("../views/ContactView.vue"),
    },
    {
      path: `${LANG}/:pathMatch(.*)*`,
      name: "not-found",
      meta: { titleKey: "page.notFound" },
      component: () => import("../views/NotFoundView.vue"),
    },
  ],
});

export const SITE_TITLE = "Loann Juillerat";

export function setPageTitle(title) {
  document.title = title ? `${title} - ${SITE_TITLE}` : SITE_TITLE;
}

let firstNavigation = true;

router.beforeEach((to, from) => {
  // First visit ever: follow the browser language once, then remember it.
  // Afterwards the URL alone decides, so a shared link always opens as is.
  if (firstNavigation) {
    firstNavigation = false;

    if (!getStoredLang()) {
      const detected = browserLang();
      storeLang(detected);

      if (detected !== DEFAULT_LANGUAGE && !to.params.lang) {
        return {
          path: localePath(to.path, detected),
          query: to.query,
          hash: to.hash,
          replace: true,
        };
      }
    }
  }

  if (!from.name) setLang(to.params.lang || DEFAULT_LANGUAGE);
});

router.beforeResolve((to) => {
  setLang(to.params.lang || DEFAULT_LANGUAGE);
});

// Pages without a static title (a project) set it themselves once loaded
router.afterEach((to) => {
  if (to.meta.titleKey) setPageTitle(t(to.meta.titleKey));
});

export default router;
