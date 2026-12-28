<script setup>
import {
  useSanityQuery,
  CONTENT_ERROR,
} from "../composables/useSanityQuery.js";
import { notFoundQuery } from "../services/queries.js";
import AboutHero from "../components/About/AboutHero.vue";
import Button from "../components/General/Button.vue";
import { useI18n } from "../i18n/index.js";

const { t, localePath } = useI18n();

const { data: hero, error } = useSanityQuery(notFoundQuery);
</script>

<template>
  <p v-if="error" role="alert">{{ CONTENT_ERROR }}</p>

  <AboutHero
    v-else-if="hero"
    :title="hero.title"
    :subtitle="hero.subtitle"
    :content="hero.content"
  >
    <RouterLink v-animate :to="localePath('/')" class="home-link">
      <Button tag="span" variant="stroke">
        {{ t("notFound.backHome") }}
        <span class="icon-arrow small" aria-hidden="true"></span>
      </Button>
    </RouterLink>
  </AboutHero>
</template>

<style scoped>
:deep(.hero-title .reveal) {
  padding-bottom: 0.12em;
}

.home-link {
  align-self: flex-start;
  text-decoration: none;
}
</style>
