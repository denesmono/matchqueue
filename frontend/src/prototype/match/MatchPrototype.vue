<!--
  PROTOTYPE (issue #4): three variants of the Match screen, switchable via ?variant=A|B|C on "/".
  Dev server only; the production build never includes it.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrototypeSwitcher from './PrototypeSwitcher.vue'
import VariantA from './VariantA.vue'
import VariantB from './VariantB.vue'
import VariantC from './VariantC.vue'
import { useFakeMatch } from './fakeMatch'
import './prototype.css'

const variants = [
  { key: 'A', name: 'Névsor (list first)', component: VariantA },
  { key: 'B', name: 'Helyek (places first)', component: VariantB },
  { key: 'C', name: 'Az én helyem (me first)', component: VariantC },
]

const route = useRoute()
const router = useRouter()
// One fake Match for all variants, so switching keeps what you did.
const match = useFakeMatch()

const current = computed(
  () => variants.find((v) => v.key === route.query.variant) ?? variants[1]!,
)

function change(key: string) {
  match.closeDialog()
  router.replace({ query: { ...route.query, variant: key } })
}
</script>

<template>
  <div class="pt">
    <component :is="current.component" :key="current.key + match.scenarioId" :match="match" />
    <PrototypeSwitcher
      :variants="variants"
      :current="current.key"
      :match="match"
      @change="change"
    />
  </div>
</template>
