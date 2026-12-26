<!-- PROTOTYPE: the floating bar. Not part of any design being judged. -->
<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { SCENARIOS, fmtFull, roleLabel, type FakeMatch } from './fakeMatch'

const props = defineProps<{
  variants: { key: string; name: string }[]
  current: string
  match: FakeMatch
}>()
const emit = defineEmits<{ change: [key: string] }>()

function step(by: number) {
  const count = props.variants.length
  const index = props.variants.findIndex((v) => v.key === props.current)
  emit('change', props.variants[(index + by + count) % count]!.key)
}

function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (target.closest('input, textarea, select, [contenteditable]')) return
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <aside class="switcher">
    <div class="row">
      <button aria-label="Previous variant" @click="step(-1)">←</button>
      <strong>{{ current }}: {{ variants.find((v) => v.key === current)?.name }}</strong>
      <button aria-label="Next variant" @click="step(1)">→</button>
    </div>
    <select
      id="prototype-scenario"
      aria-label="Scenario"
      :value="match.scenarioId"
      @change="match.load(($event.target as HTMLSelectElement).value)"
    >
      <option v-for="s in SCENARIOS" :key="s.id" :value="s.id">{{ s.label }}</option>
    </select>
    <p>
      {{ fmtFull(match.now) }} · you: {{ match.me.name }}, {{ roleLabel[match.me.role] }},
      {{ match.me.passHolder ? 'pass' : 'no pass' }} · {{ match.attendeeCount }} in,
      {{ match.waitCount }} waiting
    </p>
  </aside>
</template>

<style scoped>
.switcher {
  position: fixed;
  z-index: 10;
  left: 50%;
  bottom: 0.5rem;
  transform: translateX(-50%);
  width: min(24rem, calc(100% - 1rem));
  padding: 0.5rem;
  border-radius: 1rem;
  background: #111;
  color: #fff;
  box-shadow: 0 0.25rem 1.5rem rgb(0 0 0 / 0.5);
  border: 2px solid #ff4fd8;
  font:
    0.8rem/1.3 ui-monospace,
    monospace;
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.switcher button,
.switcher select {
  min-height: 0;
  padding: 0;
  font: inherit;
  color: #fff;
  background: #2a2a2a;
  border: 1px solid #555;
  border-radius: 0.5rem;
}
.switcher button {
  width: 3rem;
  height: 2rem;
  cursor: pointer;
}
.switcher select {
  width: 100%;
  height: 2rem;
  margin-top: 0.35rem;
}
p {
  margin: 0.35rem 0 0;
  text-align: center;
  color: #bbb;
}
</style>
