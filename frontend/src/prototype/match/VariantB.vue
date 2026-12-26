<!-- PROTOTYPE variant B "Helyek": the 14 places as tiles; you take a free one. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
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
  type Row,
} from './fakeMatch'

const props = defineProps<{ match: FakeMatch }>()
const guestOpen = ref(false)

const freePlaces = computed(() => 14 - props.match.attendeeCount)
// the second own Sign-up cannot be cancelled: the button stays visible but disabled
const isFinal = computed(() => !!props.match.mySignUp && props.match.cancelUsed)
const showSignUp = computed(() => !props.match.mySignUp || isFinal.value)
const freeReason = computed(() => (showSignUp.value ? props.match.signUpBlock : null))
// warn before the second Sign-up is made
const lastChance = computed(
  () => !props.match.mySignUp && props.match.cancelUsed && !props.match.signUpBlock,
)
// explanations sit right under the button they are about
const signUpNote = computed(
  () =>
    freeReason.value ??
    (lastChance.value
      ? 'Egyszer már lemondtad: ha most jelentkezel, azt már nem tudod lemondani.'
      : null),
)
const guestNote = computed(() =>
  props.match.guestBlock === freeReason.value ? null : props.match.guestBlock,
)
const sections = computed(() => [
  { key: 'in', rows: props.match.lists.attendees },
  { key: 'wait', rows: props.match.lists.waitlist },
])
const tileClass = (row: Row) => ({
  mine: row.mine,
  cancelled: !!row.signUp.cancelledAt,
  keeper: row.signUp.role === 'GK',
  flex: row.signUp.role === 'FLEX',
})
</script>

<template>
  <main class="b">
    <header>
      <div>
        <p class="when">Kedd 19:00–20:30</p>
        <h1>Bikás park</h1>
      </div>
      <p class="count">
        <span>{{ match.attendeeCount }}</span
        >/14
      </p>
    </header>

    <p class="status" :class="match.status.tone">{{ match.status.text }}</p>

    <p class="facts">
      <span class="amount"
        >Pályadíj: <strong>{{ fmtFt(MATCH_PRICE) }}</strong></span
      >
      <span v-if="match.perPerson !== null" class="amount">
        · Fejenként: <strong>{{ fmtFt(match.perPerson) }}</strong></span
      >
      <small v-if="match.perPerson !== null && !match.closed">(a létszámtól függően változik)</small>
    </p>

    <a class="rules" :href="RULES_URL" target="_blank" rel="noopener">
      <strong>Szabályok</strong>
      <small>Jelentkezés, lemondás, szankciók →</small>
    </a>

    <template v-for="section in sections" :key="section.key">
      <div v-if="section.key === 'in'" class="list-head">
        <h2>Játékosok</h2>
        <button @click="match.refresh()">{{ match.refreshed ? 'Frissítve' : 'Frissítés' }}</button>
      </div>
      <h2 v-else-if="section.rows.length || freePlaces === 0" class="bench">Várólista</h2>

      <ul>
        <li v-for="row in section.rows" :key="row.signUp.id" :class="tileClass(row)">
          <span class="top">
            <span>{{ row.number ?? '–' }}</span>
            <span v-if="row.signUp.role === 'GK'" class="badge">kapus</span>
            <span v-else-if="row.signUp.role === 'FLEX'" class="badge">(kapus)</span>
          </span>
          <strong class="name">{{ row.signUp.name }}</strong>
          <small v-if="row.signUp.role === 'FIELD'">{{ roleLabel[row.signUp.role] }}</small>
          <small>{{ fmtStamp(row.signUp.at) }}</small>
          <small v-if="row.signUp.guestOf">beírta: {{ row.signUp.guestOf }}</small>
          <small v-if="row.signUp.optional"><em>(a megjelenés nem kötelező)</em></small>
          <small v-if="row.signUp.cancelledAt">{{ cancelNote(row.signUp) }}</small>
          <button
            v-if="row.canCancel || row.final"
            class="danger"
            :disabled="row.final"
            @click="match.askCancel(row.signUp.id)"
          >
            Lemondás
          </button>
          <small v-if="row.final">Egyszer már lemondtad.</small>
        </li>

        <!-- empty places: tapping the first one signs you up -->
        <template v-if="section.key === 'in' && !match.closed">
          <template v-for="i in freePlaces" :key="'free' + i">
            <li class="free">
              <button
                v-if="i === 1 && showSignUp"
                class="primary"
                :disabled="!!match.signUpBlock"
                @click="match.signUp()"
              >
                + Jelentkezek
              </button>
              <span v-else>Szabad hely</span>
            </li>
            <li v-if="i === 1 && signUpNote" class="note">{{ signUpNote }}</li>
          </template>
          <template v-if="freePlaces > 0">
            <li class="free">
              <button :disabled="!!match.guestBlock" @click="guestOpen = true">
                + Vendég beírása
              </button>
            </li>
            <li v-if="guestNote" class="note">{{ guestNote }}</li>
          </template>
        </template>
        <template v-if="section.key === 'wait' && !match.closed && freePlaces === 0">
          <li v-if="showSignUp" class="free">
            <button class="primary" :disabled="!!match.signUpBlock" @click="match.signUp()">
              + Várólistára
            </button>
          </li>
          <li v-if="signUpNote" class="note">{{ signUpNote }}</li>
          <li class="free">
            <button :disabled="!!match.guestBlock" @click="guestOpen = true">
              + Vendég beírása
            </button>
          </li>
          <li v-if="guestNote" class="note">{{ guestNote }}</li>
        </template>
      </ul>
    </template>

    <div v-if="match.dialog || guestOpen" class="backdrop">
      <div class="sheet" role="dialog" aria-modal="true">
        <DialogBody v-if="match.dialog" :match="match" />
        <GuestForm v-else :match="match" @done="guestOpen = false" />
      </div>
    </div>
  </main>
</template>

<style scoped>
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: -1rem -1rem 0;
  padding: 1rem;
  background: var(--pt-pitch);
  color: var(--pt-pitch-ink);
}
header p,
h1 {
  margin: 0;
}
h1,
h2,
.count {
  font-family: var(--pt-display);
  text-transform: uppercase;
}
h1 {
  font-size: 2.25rem;
  line-height: 1.1;
}
.count {
  font-size: 1.5rem;
  font-variant-numeric: tabular-nums;
}
.count span {
  font-size: 3.5rem;
  font-weight: 700;
}
.status {
  margin: 0 -1rem;
  padding: 0.5rem 1rem;
  background: var(--pt-surface);
  border-bottom: 1px solid var(--pt-line);
  font-weight: 700;
}
.status.warn,
.status.off {
  background: var(--pt-warn-bg);
  color: var(--pt-warn-ink);
}
.facts {
  margin: 0.75rem 0;
}
.amount {
  white-space: nowrap;
}
.facts small {
  display: block;
  color: var(--pt-muted);
}
.rules {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.4rem 0.6rem;
  border: 2px solid var(--pt-pitch);
  border-radius: 0.75rem;
  text-decoration: none;
  white-space: nowrap;
}
.rules small {
  color: inherit;
  font-size: 0.75rem;
}
h2 {
  margin: 1.25rem 0 0.5rem;
  font-size: 1.25rem;
}
.list-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0.75rem 0 0.5rem;
}
.list-head h2 {
  margin: 0;
}
h2.bench {
  border-top: 3px dashed var(--pt-ink);
  padding-top: 0.75rem;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
  grid-auto-flow: row dense;
  gap: 0.5rem;
}
li {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0.5rem;
  background: var(--pt-surface);
  border: 1px solid var(--pt-line);
  border-radius: 0.5rem;
  line-height: 1.35;
}
li.keeper {
  border-top: 4px solid var(--pt-warn-ink);
}
li.flex {
  border-top: 4px solid var(--pt-flex-ink);
}
li.mine {
  background: var(--pt-mine);
  border-color: var(--pt-pitch);
}
.top {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: var(--pt-muted);
  font-variant-numeric: tabular-nums;
}
.badge {
  background: var(--pt-warn-bg);
  color: var(--pt-warn-ink);
  border-radius: 999px;
  padding: 0 0.5rem;
  font-weight: 700;
}
li.flex .badge {
  background: var(--pt-flex-bg);
  color: var(--pt-flex-ink);
}
.name {
  font-size: 1.15rem;
  overflow-wrap: anywhere;
}
small {
  color: var(--pt-muted);
  font-variant-numeric: tabular-nums;
}
.cancelled {
  border-style: dashed;
  background: transparent;
}
.cancelled .name {
  text-decoration: line-through;
  color: var(--pt-muted);
}
li button {
  margin-top: 0.35rem;
}
li.free {
  justify-content: center;
  align-items: stretch;
  text-align: center;
  min-height: 5rem;
  background: transparent;
  border: 2px dashed var(--pt-line);
  color: var(--pt-muted);
}
li.note {
  grid-column: 1 / -1;
  background: var(--pt-warn-bg);
  color: var(--pt-warn-ink);
  border: 0;
  font-size: 0.9rem;
}
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgb(0 0 0 / 0.55);
}
.sheet {
  width: 100%;
  max-width: 40rem;
  max-height: 85%;
  overflow-y: auto;
  padding: 1.25rem 1.25rem 2rem;
  background: var(--pt-surface);
  border-radius: 1.25rem 1.25rem 0 0;
}
</style>
