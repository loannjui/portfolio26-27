import { computed, onScopeDispose, ref, toValue, watch } from "vue";
import { sanity } from "@/services/sanity.js";
import { cachedFetch } from "@/services/sanityCache.js";
import { lang, t } from "@/i18n/index.js";

// Shown in place of a section whose query failed, in the current language
export const CONTENT_ERROR = computed(() => t("content.error", lang.value));

/**
 * Runs a GROQ query and exposes its result reactively.
 *
 * In development, listens for dataset mutations and re-queries Sanity as soon
 * as a document changes: edits made in the Studio show up without reloading
 * the page. In production, no listener is set up.
 *
 * The current language is passed as $lang, and the query runs again when the
 * visitor switches language.
 *
 * @param {string} query - GROQ query
 * @param {Object|Function} [params={}] - Query parameters, or a getter for reactive ones
 * @returns {Object} { data, error, loading, refresh }
 */
export function useSanityQuery(query, params = {}) {
  const data = ref(null);
  const error = ref(null);
  const loading = ref(true);

  async function refresh({ force = false } = {}) {
    loading.value = true;

    try {
      data.value = await cachedFetch(
        query,
        { ...toValue(params), lang: lang.value },
        { force },
      );
      error.value = null;
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  }

  refresh();

  watch([lang, () => JSON.stringify(toValue(params))], () => refresh());

  if (import.meta.env.DEV) {
    // '*' listens to the whole dataset: in dev we favour simplicity.
    // includeResult/includeMutations are false because we refetch anyway,
    // so there is no point in sending the document over the wire.
    const subscription = sanity
      .listen(
        "*",
        {},
        {
          visibility: "query",
          includeResult: false,
          includeMutations: false,
        },
      )
      .subscribe({
        next: (event) => {
          if (event.type === "mutation") refresh({ force: true });
        },
        error: (err) => console.warn("Sanity listener interrupted", err),
      });

    onScopeDispose(() => subscription.unsubscribe());
  }

  return { data, error, loading, refresh };
}
