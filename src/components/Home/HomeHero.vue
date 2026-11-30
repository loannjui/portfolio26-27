<script setup>
import SanityImage from "../General/SanityImage.vue";

defineProps({
  title: {
    type: String,
    default: "",
  },
  subtitle: {
    type: String,
    default: "",
  },
  content: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <section id="home" class="hero container flex-column flex-end gap-md">
    <template v-for="block in content" :key="block._key">
      <h4
        v-animate
        class="flex-xs-12 flex-md-8 flex-xl-5"
        v-if="block._type === 'textBlock'"
      >
        {{ block.content }}
      </h4>
      <div
        v-animate
        class="hero-img"
        v-else-if="block._type === 'reference' && block.image"
      >
        <SanityImage
          class="img-responsive"
          :source="block.image"
          :alt="block.alt"
          sizes="(min-width: 1440px) 33vw, (min-width: 768px) 50vw, 100vw"
          loading="eager"
          fetchpriority="high"
        />
      </div>
    </template>

    <h1 class="hero-title">
      <span v-animate:reveal class="reveal"
        ><span>{{ title }}</span></span
      >
      <span v-if="subtitle" v-animate:reveal class="hero-subtitle reveal"
        ><span>{{ subtitle }}</span></span
      >
    </h1>
  </section>
</template>
