<!-- PROTOTYPE variant C "Az én helyem": first your own status and one button, the names after. -->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import DialogBody from './DialogBody.vue'
import GuestForm from './GuestForm.vue'
import {
  MATCH_PRICE,
  RULES_URL,
  cancelNote,
  fmtFt,
  fmtStamp,
  roleLabel,
  type FakeMatch,
} from './fakeMatch'

const props = defineProps<{ match: FakeMatch }>()
const guestOpen = ref(false)
const details = ref(false)
const card = ref<HTMLElement | null>(null)

const headline = computed(() => {
  const m = props.match
  if (m.phase === 'called-off') return 'Elmaradt'
  if (m.phase === 'played') return 'Lejátszva'
  if (!m.mySignUp) return 'Nem jelentkeztél'
  return m.mySignUp.hasPlace ? 'Benne vagy' : 'Várólistán vagy'
})
const myGuests = computed(() =>
  [...props.match.lists.attendees, ...props.match.lists.waitlist].filter(
    (row) => row.signUp.guestOf === props.match.me.name && !row.signUp.cancelledAt,
  ),
)
const sections = computed(() => [
  { key: 'in', title: 'Ki jön?', rows: props.match.lists.attendees },
  { key: 'wait', title: 'Várólista', rows: props.match.lists.waitlist },
])

// Questions and results appear inside the top card, so scroll it into view.
watch(
  () => props.match.dialog,
  async (dialog) => {
    if (!dialog) return
    await nextTick()
    card.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  },
)
</script>

<template>
  <main class="c">
    <p class="top">
      <span>Kedd 19:00–20:30 · Bikás park</span>
      <button @click="match.refresh()">{{ match.refreshed ? 'Frissítve' : 'Frissítés' }}</button>
    </p>

    <section ref="card" class="card" :class="{ in: match.mySignUp?.hasPlace }">
      <div v-if="match.dialog" class="inline" aria-live="polite">
        <DialogBody :match="match" />
      </div>
      <GuestForm v-else-if="guestOpen" :match="match" @done="guestOpen = false" />
      <template v-else>
        <h1>{{ headline }}</h1>
        <p v-if="match.mySignUp && !match.closed" class="place">
          {{ match.myPosition }}. hely
          <template v-if="match.mySignUp.optional"> (a megjelenés nem kötelező)</template>
        </p>

        <div class="meter" role="img" :aria-label="`${match.attendeeCount} fő a 14-ből`">
          <span v-for="i in 14" :key="i" :class="{ on: i <= match.attendeeCount }" />
        </div>
        <p class="numbers">
          {{ match.attendeeCount }}/14 fő
          <template v-if="match.waitCount"> · {{ match.waitCount }} a várólistán</template>
        </p>

        <p class="status" :class="match.status.tone">
          <template v-if="!match.closed">{{ match.status.text }}</template>
        </p>

        <template v-if="!match.closed">
          <button
            v-if="!match.mySignUp"
            class="primary big"
            :disabled="!!match.signUpBlock"
            @click="match.signUp()"
          >
            {{ match.attendeeCount >= 14 ? 'Várólistára jelentkezek' : 'Jelentkezek' }}
          </button>
          <button
            v-else
            class="danger big"
            :disabled="match.cancelUsed"
            @click="match.askCancel(match.mySignUp.id)"
          >
            Lemondás
          </button>
          <p v-if="!match.mySignUp && match.signUpBlock" class="reason">{{ match.signUpBlock }}</p>
        </template>

        <p class="price">
          <template v-if="match.perPerson !== null">
            Fejenként: <strong>{{ fmtFt(match.perPerson) }}</strong>
            <template v-if="!match.closed"> (a létszámtól függően változik)</template>
          </template>
          <template v-else>Pályadíj: {{ fmtFt(MATCH_PRICE) }}</template>
        </p>
      </template>
    </section>

    <a class="rules" :href="RULES_URL" target="_blank" rel="noopener">
      <span>Szabályok</span><span aria-hidden="true">→</span>
    </a>

    <section v-if="!match.closed" class="guests">
      <h2>Vendégeim</h2>
      <p v-for="row in myGuests" :key="row.signUp.id" class="guest">
        <span>{{ row.signUp.name }} ({{ roleLabel[row.signUp.role] }})</span>
        <button class="danger" @click="match.askCancel(row.signUp.id)">Lemondás</button>
      </p>
      <button :disabled="!!match.guestBlock" @click="guestOpen = true">+ Vendég beírása</button>
      <p v-if="match.guestBlock" class="reason">{{ match.guestBlock }}</p>
    </section>

    <template v-for="section in sections" :key="section.key">
      <section v-if="section.key === 'in' || section.rows.length" :class="section.key">
        <h2>{{ section.title }}</h2>
        <p v-if="!section.rows.length" class="reason">Még senki nem jelentkezett.</p>

        <ol v-if="!details" class="chips">
          <li
            v-for="row in section.rows"
            :key="row.signUp.id"
            :class="{ mine: row.mine, cancelled: row.signUp.cancelledAt }"
          >
            <span class="name">{{ row.signUp.name }}</span>
            <small v-if="row.signUp.role === 'GK'">kapus</small>
          </li>
        </ol>
        <ul v-else class="full">
          <li
            v-for="row in section.rows"
            :key="row.signUp.id"
            :class="{ mine: row.mine, cancelled: row.signUp.cancelledAt }"
          >
            {{ row.number }}
            <span class="name">
              {{ fmtStamp(row.signUp.at) }} - {{ row.signUp.name }} ({{
                roleLabel[row.signUp.role]
              }})<template v-if="row.signUp.guestOf"> - beírta: {{ row.signUp.guestOf }}</template>
            </span>
            <em v-if="row.signUp.optional"> (a megjelenés nem kötelező)</em>
            <small v-if="row.signUp.cancelledAt"> {{ cancelNote(row.signUp) }}</small>
          </li>
        </ul>
      </section>
    </template>

    <button class="toggle" @click="details = !details">
      {{ details ? 'Csak a nevek' : 'Részletek (időpont, poszt, lemondások)' }}
    </button>
  </main>
</template>

<style scoped>
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 0.5rem;
  color: var(--pt-muted);
}
.card {
  padding: 1.5rem 1.25rem;
  border-radius: 1.5rem;
  border: 2px solid var(--pt-line);
  background: var(--pt-surface);
  text-align: center;
}
.card.in {
  border-color: var(--pt-pitch);
  background: var(--pt-mine);
}
.inline,
.card form {
  text-align: left;
}
h1 {
  font-family: var(--pt-display);
  font-size: 3rem;
  line-height: 1;
  margin: 0;
}
.place {
  margin: 0.25rem 0;
  font-weight: 700;
}
.meter {
  display: grid;
  grid-template-columns: repeat(14, 1fr);
  gap: 3px;
  margin-top: 1rem;
}
.meter span {
  height: 1rem;
  border-radius: 3px;
  background: var(--pt-line);
}
.meter span.on {
  background: var(--pt-pitch);
}
.numbers {
  margin: 0.35rem 0;
  font-variant-numeric: tabular-nums;
}
.status {
  color: var(--pt-muted);
}
.status.warn {
  background: var(--pt-warn-bg);
  color: var(--pt-warn-ink);
  border-radius: 0.5rem;
  padding: 0.5rem;
}
.status:empty {
  display: none;
}
.pt button.big,
button.big {
  width: 100%;
  min-height: 3.5rem;
  font-size: 1.25rem;
  border-radius: 999px;
}
.price,
.reason {
  color: var(--pt-muted);
  font-size: 0.9rem;
}
.rules {
  display: flex;
  justify-content: space-between;
  margin: 0.75rem 0;
  padding: 0.75rem 1.25rem;
  border-radius: 999px;
  border: 2px solid var(--pt-pitch);
  font-weight: 700;
  text-decoration: none;
}
h2 {
  font-size: 1rem;
  margin: 1.25rem 0 0.5rem;
}
.guest {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0 0 0.5rem;
}
.wait {
  border-top: 3px dashed var(--pt-ink);
  margin-top: 1rem;
}
.chips {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
}
.chips li {
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  background: var(--pt-surface);
  border: 1px solid var(--pt-line);
}
.chips li.mine {
  background: var(--pt-mine);
  border-color: var(--pt-pitch);
  font-weight: 700;
}
.chips small {
  margin-left: 0.35rem;
  color: var(--pt-muted);
}
.cancelled .name {
  text-decoration: line-through;
  color: var(--pt-muted);
}
.full {
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}
.full li {
  padding: 0.3rem 0;
  border-bottom: 1px solid var(--pt-line);
}
.full li.mine {
  font-weight: 700;
}
.toggle {
  width: 100%;
  margin-top: 1rem;
}
</style>
