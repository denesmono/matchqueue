// PROTOTYPE: throwaway, in-memory stand-in for a Match. Not the real business rules.
// The rules follow GLOSSARY.md and the resolution comment on issue #3.
import { computed, reactive, ref } from 'vue'

export type Role = 'GK' | 'FLEX' | 'FIELD'

export interface SignUp {
  id: number
  name: string
  role: Role
  at: Date
  guestOf?: string
  /** true once the Sign-up holds one of the 14 places (kept after cancelling) */
  hasPlace: boolean
  cancelledAt?: Date
  cancelReason?: string
  /** promoted after the Standby cut-off */
  optional?: boolean
}

export interface Row {
  signUp: SignUp
  number: string | null
  mine: boolean
  canCancel: boolean
}

export type Dialog =
  | { kind: 'confirm'; signUpId: number; late: boolean; name: string; note: string | null }
  | { kind: 'message'; text: string; tone: 'ok' | 'warn' }

export type Phase = 'before' | 'pass' | 'open' | 'played' | 'called-off'

const PLACES = 14
const CAP = 20
const GUEST_LIMIT = 6
const CANCEL_LIMIT = 2
export const MATCH_PRICE = 24000
export const RULES_URL = 'https://sites.google.com/'

// Monday 2026.12.28 and Tuesday 2026.12.29
const mon = (h: number, m = 0, s = 0) => new Date(2026, 11, 28, h, m, s)
const tue = (h: number, m = 0, s = 0) => new Date(2026, 11, 29, h, m, s)

const WAITLIST_TEXT =
  'Várólistára kerültél. A várólistáról szankciók nélkül le lehet jelentkezni. Ha viszont kedd 17:00-ig lemondja valaki a részvételt és ezáltal az első 14 főbe kerülsz, köteles vagy eljönni, különben ugyanazok a szankciók vonatkoznak rád, mint az első 14 jelentkezőre. Kedd 17:00 után viszont nem várható el, hogy készenlétben állj, ezért utána már nem téged érintenek a szankciók, hanem azt, aki olyan későn mondta le a focit.'
export const LATE_TEXT =
  'Elmúlt dél, ezért a lemondás szankcióval jár: ki kell fizetni a részvétel árát, kivéve, ha tudsz szerezni magad helyett embert és ezáltal nem marad el a foci'
const FREE_DONE_TEXT = 'A lemondás sikeres, pénzbeli szankcióval NEM jár'

const pad = (n: number) => String(n).padStart(2, '0')
export const fmtStamp = (d: Date) =>
  `${pad(d.getMonth() + 1)}.${pad(d.getDate())}. ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
export const fmtFull = (d: Date) =>
  `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}. ${pad(d.getHours())}:${pad(d.getMinutes())}`
export const fmtFt = (n: number) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0Ft`
export const roleLabel: Record<Role, string> = {
  GK: 'kapus',
  FLEX: 'kapus vagy akár mezőnyjátékos',
  FIELD: 'mezőnyjátékos',
}
export const cancelNote = (s: SignUp) =>
  s.cancelledAt
    ? s.cancelReason
      ? `törölve ${fmtFull(s.cancelledAt)}-kor (${s.cancelReason})`
      : `lemondta ${fmtFull(s.cancelledAt)}-kor`
    : ''

interface Me {
  name: string
  role: Role
  passHolder: boolean
}

interface State {
  now: Date
  me: Me
  signUps: SignUp[]
  /** Pass-holder Goalkeepers who have not signed up yet */
  keepersWithPassWaiting: number
}

const PEOPLE: [string, Role][] = [
  ['Bence', 'FIELD'],
  ['Kapus Karcsi', 'GK'],
  ['Gabesz', 'FIELD'],
  ['Zoli', 'FIELD'],
  ['Tomi', 'FLEX'],
  ['Laci', 'FIELD'],
  ['Misi', 'FIELD'],
  ['Öcsi', 'GK'],
  ['Dodi', 'FIELD'],
  ['Feri', 'FIELD'],
  ['Andris', 'FIELD'],
  ['Balu', 'FLEX'],
  ['Gergő', 'FIELD'],
  ['Sanyi', 'FIELD'],
  ['Kristóf', 'FIELD'],
  ['Marci', 'FIELD'],
  ['Robi', 'FIELD'],
  ['Norbi', 'FIELD'],
  ['Ádám', 'FIELD'],
]

let nextId = 1

function add(state: State, name: string, role: Role, at: Date, guestOf?: string): SignUp {
  const signUp: SignUp = { id: nextId++, name, role, at, guestOf, hasPlace: false }
  state.signUps.push(signUp)
  return signUp
}

const active = (state: State) =>
  state.signUps.filter((s) => !s.cancelledAt).sort((a, b) => a.at.getTime() - b.at.getTime())

/** Give free places to waiting Sign-ups in order, skipping a third Goalkeeper. */
function promote(state: State, at: Date, isPromotion: boolean) {
  for (const s of active(state)) {
    const attendees = active(state).filter((a) => a.hasPlace)
    if (attendees.length >= PLACES) return
    if (s.hasPlace) continue
    if (s.role === 'GK' && attendees.filter((a) => a.role === 'GK').length >= 2) continue
    s.hasPlace = true
    if (isPromotion && at >= tue(17)) s.optional = true
  }
}

function cancel(state: State, signUp: SignUp, at: Date, reason?: string) {
  signUp.cancelledAt = at
  signUp.cancelReason = reason
  promote(state, at, true)
}

/** Sign up the first `count` people from the list, one every few minutes from `start`. */
function crowd(state: State, count: number, start: Date, skip: string[] = []) {
  PEOPLE.filter(([name]) => !skip.includes(name))
    .slice(0, count)
    .forEach(([name, role], i) => add(state, name, role, new Date(start.getTime() + i * 431_000)))
  promote(state, start, false)
}

function base(now: Date, me: Partial<Me> = {}): State {
  return {
    now,
    me: { name: 'Peti', role: 'FIELD', passHolder: true, ...me },
    signUps: [],
    keepersWithPassWaiting: 0,
  }
}

export const SCENARIOS: { id: string; label: string; build: () => State }[] = [
  {
    id: 'open',
    label: 'Open window: places free',
    build: () => {
      const s = base(mon(15, 30))
      crowd(s, 11, mon(8, 2, 11))
      add(s, 'Józsi', 'FIELD', mon(12, 40, 2), 'Peti')
      promote(s, s.now, false)
      cancel(s, s.signUps[3]!, mon(13, 12, 0))
      return s
    },
  },
  {
    id: 'mine',
    label: 'Open window: you and a guest are in',
    build: () => {
      const s = base(mon(16, 0))
      crowd(s, 6, mon(8, 2, 11))
      add(s, 'Peti', 'FIELD', mon(9, 15, 33))
      add(s, 'Józsi', 'FIELD', mon(12, 40, 2), 'Peti')
      promote(s, s.now, false)
      cancel(s, s.signUps[2]!, mon(13, 12, 0))
      return s
    },
  },
  {
    id: 'full',
    label: 'Open window: full, waitlist',
    build: () => {
      const s = base(tue(9, 30))
      crowd(s, 17, mon(8, 2, 11))
      cancel(s, s.signUps[5]!, mon(20, 4, 0))
      return s
    },
  },
  {
    id: 'two-keepers',
    label: 'Open window: you are the third goalkeeper',
    build: () => {
      const s = base(mon(17, 0), { role: 'GK', passHolder: false })
      crowd(s, 10, mon(8, 2, 11))
      return s
    },
  },
  {
    id: 'cap',
    label: 'Open window: 20 sign-ups (cap)',
    build: () => {
      const s = base(tue(10, 0))
      crowd(s, 19, mon(8, 2, 11))
      add(s, 'Józsi', 'FIELD', tue(9, 0, 0), 'Bence')
      promote(s, s.now, false)
      return s
    },
  },
  {
    id: 'before',
    label: 'Before Monday 08:00',
    build: () => base(new Date(2026, 11, 26, 18, 0)),
  },
  {
    id: 'pass-holder',
    label: 'Pass window: you hold a pass',
    build: () => {
      const s = base(mon(9, 10))
      crowd(s, 6, mon(8, 0, 4))
      return s
    },
  },
  {
    id: 'pass-none',
    label: 'Pass window: no pass (one unmarked holder)',
    build: () => {
      const s = base(mon(10, 30), { passHolder: false })
      crowd(s, 7, mon(8, 0, 4))
      cancel(s, s.signUps[3]!, mon(10, 5, 0), 'a bérletet visszavonták')
      return s
    },
  },
  {
    id: 'pass-keeper',
    label: 'Pass window: goalkeeper exception',
    build: () => {
      const s = base(mon(9, 45), { role: 'GK', passHolder: false })
      crowd(s, 6, mon(8, 0, 4))
      return s
    },
  },
  {
    id: 'late',
    label: 'Tuesday after 12:00: late cancellation',
    build: () => {
      const s = base(tue(14, 20))
      crowd(s, 10, mon(8, 2, 11))
      add(s, 'Peti', 'FIELD', mon(12, 3, 9))
      promote(s, s.now, false)
      return s
    },
  },
  {
    id: 'few',
    label: 'Tuesday after 12:00: fewer than 10',
    build: () => {
      const s = base(tue(13, 0))
      crowd(s, 8, mon(8, 2, 11))
      return s
    },
  },
  {
    id: 'standby',
    label: 'Tuesday after 17:00: promoted player',
    build: () => {
      const s = base(tue(17, 45))
      crowd(s, 14, mon(8, 2, 11))
      add(s, 'Peti', 'FIELD', mon(19, 3, 9))
      promote(s, mon(19, 3, 9), false)
      cancel(s, s.signUps[2]!, tue(17, 20, 0))
      return s
    },
  },
  {
    id: 'played',
    label: 'Match played',
    build: () => {
      const s = base(tue(21, 0))
      crowd(s, 14, mon(8, 2, 11))
      cancel(s, s.signUps[6]!, tue(8, 14, 0))
      return s
    },
  },
  {
    id: 'called-off',
    label: 'Match called off (fewer than 10)',
    build: () => {
      const s = base(tue(21, 0))
      crowd(s, 9, mon(8, 2, 11))
      cancel(s, s.signUps[2]!, tue(15, 2, 0))
      return s
    },
  },
]

function guests(state: State, count: number, from: Date) {
  ;['Józsi', 'Pista', 'Sanyi bá', 'Dénes', 'Lali', 'Vili'].slice(0, count).forEach((name, i) => {
    add(state, name, 'FIELD', new Date(from.getTime() + i * 67_000), state.me.name)
  })
  promote(state, state.now, false)
}

SCENARIOS.push(
  {
    id: 'cancelled-once',
    label: 'Limit: you cancelled once',
    build: () => {
      const s = base(mon(16, 0))
      crowd(s, 6, mon(8, 2, 11))
      cancel(s, add(s, 'Peti', 'FIELD', mon(9, 15, 33)), mon(13, 0, 0))
      return s
    },
  },
  {
    id: 'second-sign-up',
    label: 'Limit: your second sign-up',
    build: () => {
      const s = base(mon(16, 0))
      crowd(s, 6, mon(8, 2, 11))
      cancel(s, add(s, 'Peti', 'FIELD', mon(9, 15, 33)), mon(13, 0, 0))
      add(s, 'Peti', 'FIELD', mon(14, 30, 5))
      promote(s, s.now, false)
      return s
    },
  },
  {
    id: 'cancelled-twice',
    label: 'Limit: you cancelled twice',
    build: () => {
      const s = base(mon(16, 0))
      crowd(s, 6, mon(8, 2, 11))
      cancel(s, add(s, 'Peti', 'FIELD', mon(9, 15, 33)), mon(13, 0, 0))
      cancel(s, add(s, 'Peti', 'FIELD', mon(14, 30, 5)), mon(15, 10, 0))
      return s
    },
  },
  {
    id: 'six-guests',
    label: 'Limit: you signed up 6 guests',
    build: () => {
      const s = base(mon(16, 0))
      crowd(s, 5, mon(8, 2, 11))
      guests(s, 6, mon(12, 10, 0))
      cancel(s, s.signUps[s.signUps.length - 1]!, mon(13, 0, 0))
      return s
    },
  },
)

export function useFakeMatch() {
  const scenarioId = ref(SCENARIOS[0]!.id)
  const state = ref<State>(SCENARIOS[0]!.build())
  const dialog = ref<Dialog | null>(null)
  const refreshed = ref(false)

  const attendeeCount = computed(
    () => active(state.value).filter((s) => s.hasPlace).length,
  )
  const activeCount = computed(() => active(state.value).length)
  const waitCount = computed(() => activeCount.value - attendeeCount.value)

  const phase = computed<Phase>(() => {
    const now = state.value.now
    if (now >= tue(19)) return attendeeCount.value < 10 ? 'called-off' : 'played'
    if (now < mon(8)) return 'before'
    return now < mon(12) ? 'pass' : 'open'
  })
  const closed = computed(() => phase.value === 'played' || phase.value === 'called-off')

  const isMine = (s: SignUp) =>
    (!s.guestOf && s.name === state.value.me.name) || s.guestOf === state.value.me.name

  const isOwn = (s: SignUp) => !s.guestOf && s.name === state.value.me.name
  // a cancellation with a reason was not made by the User, so it does not count
  const ownCancellations = computed(
    () => state.value.signUps.filter((s) => isOwn(s) && s.cancelledAt && !s.cancelReason).length,
  )

  const lists = computed(() => {
    const sorted = [...state.value.signUps].sort((a, b) => a.at.getTime() - b.at.getTime())
    let n = 0
    const row = (s: SignUp): Row => ({
      signUp: s,
      number: s.cancelledAt ? null : `${pad(++n)}.`,
      mine: isMine(s),
      canCancel: isMine(s) && !s.cancelledAt && !closed.value && phase.value !== 'before',
    })
    // attendees first so the numbering continues below the line
    const attendees = sorted.filter((s) => s.hasPlace).map(row)
    const waitlist = sorted.filter((s) => !s.hasPlace).map(row)
    return { attendees, waitlist }
  })

  const mySignUp = computed(
    () =>
      active(state.value).find((s) => !s.guestOf && s.name === state.value.me.name) ?? null,
  )
  /** 1-based position among attendees, or on the waitlist */
  const myPosition = computed(() => {
    const me = mySignUp.value
    if (!me) return null
    const group = active(state.value).filter((s) => s.hasPlace === me.hasPlace)
    return group.indexOf(me) + 1
  })

  const capBlock = computed(() =>
    activeCount.value >= CAP ? 'Betelt (legfeljebb 20 jelentkezés)' : null,
  )

  /** Why the signed-in User cannot sign up right now, or null if they can. */
  const signUpBlock = computed<string | null>(() => {
    const { me, keepersWithPassWaiting } = state.value
    if (ownCancellations.value >= CANCEL_LIMIT)
      return 'Ezt a meccset már kétszer lemondtad, ezért nem jelentkezhetsz újra.'
    if (phase.value === 'before') return 'Jelentkezni hétfő 8:00-tól lehet.'
    if (phase.value === 'pass' && !me.passHolder) {
      if (me.role !== 'GK') return 'Hétfő 12:00-ig csak fizető bérletesek jelentkezhetnek.'
      const keepers = active(state.value).filter((s) => s.role === 'GK').length
      if (keepers + keepersWithPassWaiting >= 2)
        return 'A kapushelyek hétfő 12:00-ig a bérleteseké.'
    }
    return capBlock.value
  })
  const guestBlock = computed<string | null>(() => {
    if (phase.value === 'before' || phase.value === 'pass')
      return 'Vendéget hétfő 12:00-tól lehet beírni.'
    // cancelled Guests count too, otherwise the limit would not stop repeated adding
    if (state.value.signUps.filter((s) => s.guestOf === state.value.me.name).length >= GUEST_LIMIT)
      return 'Egy meccsre legfeljebb 6 vendéget írhatsz be, a lemondottak is számítanak.'
    return capBlock.value
  })

  const status = computed<{ text: string; tone: 'info' | 'warn' | 'done' | 'off' }>(() => {
    const now = state.value.now
    switch (phase.value) {
      case 'before':
        return { text: 'Jelentkezés hétfő 8:00-tól.', tone: 'info' }
      case 'pass':
        return { text: 'Bérletes időszak: hétfő 12:00-tól bárki jelentkezhet.', tone: 'info' }
      case 'played':
        return { text: 'Lejátszva', tone: 'done' }
      case 'called-off':
        return { text: 'Elmaradt', tone: 'off' }
      default:
        if (now >= tue(12) && attendeeCount.value < 10)
          return { text: 'Még nincs meg a 10 fő. Ha így marad, a meccs elmarad.', tone: 'warn' }
        if (now >= tue(17))
          return {
            text: 'Aki mostantól kerül be a várólistáról, annak a megjelenés nem kötelező.',
            tone: 'info',
          }
        if (now >= tue(12))
          return { text: 'Elmúlt dél: a lemondás szankcióval járhat.', tone: 'warn' }
        return { text: 'Jelentkezés kedd 19:00-ig.', tone: 'info' }
    }
  })

  /** null when nothing per person should be shown */
  const perPerson = computed(() =>
    phase.value === 'called-off' || attendeeCount.value === 0
      ? null
      : Math.ceil(MATCH_PRICE / attendeeCount.value),
  )

  function tick() {
    state.value.now = new Date(state.value.now.getTime() + 7_000)
    return state.value.now
  }

  function announce(signUp: SignUp, guest: boolean) {
    const who = guest ? signUp.name : null
    if (signUp.hasPlace) {
      dialog.value = {
        kind: 'message',
        tone: 'ok',
        text: who ? `${who} felkerült a csapatba.` : 'Sikeres jelentkezés, benne vagy a csapatban!',
      }
    } else if (signUp.role === 'GK' && attendeeCount.value < PLACES) {
      dialog.value = {
        kind: 'message',
        tone: 'warn',
        text: `Már van két kapus, ezért ${who ? `${who} várólistára került` : 'várólistára kerültél'}. Akkor jöhet a csapatba, ha az egyik kapus lemondja.`,
      }
    } else {
      dialog.value = { kind: 'message', tone: 'warn', text: WAITLIST_TEXT }
    }
  }

  function signUp() {
    if (signUpBlock.value || mySignUp.value || closed.value) return
    const at = tick()
    const added = add(state.value, state.value.me.name, state.value.me.role, at)
    promote(state.value, at, false)
    announce(added, false)
  }

  /** Returns an error message, or null when the Guest was signed up. */
  function addGuest(name: string, role: Role): string | null {
    const trimmed = name.trim()
    if (guestBlock.value) return guestBlock.value
    if (!trimmed) return 'Add meg a vendég nevét.'
    if (active(state.value).some((s) => s.name.toLowerCase() === trimmed.toLowerCase()))
      return 'Ilyen név már szerepel a listán.'
    const at = tick()
    const added = add(state.value, trimmed, role, at, state.value.me.name)
    promote(state.value, at, false)
    announce(added, true)
    return null
  }

  function isLate(signUp: SignUp) {
    if (state.value.now < tue(12) || !signUp.hasPlace || signUp.optional) return false
    // count the attendees as they would be after this cancellation and any Promotion
    const copy: State = { ...state.value, signUps: state.value.signUps.map((s) => ({ ...s })) }
    cancel(copy, copy.signUps.find((s) => s.id === signUp.id)!, state.value.now)
    return active(copy).filter((s) => s.hasPlace).length < 12
  }

  function askCancel(signUpId: number) {
    const target = state.value.signUps.find((s) => s.id === signUpId)
    if (!target) return
    dialog.value = {
      kind: 'confirm',
      signUpId,
      late: isLate(target),
      name: target.name,
      note: !isOwn(target)
        ? null
        : ownCancellations.value + 1 < CANCEL_LIMIT
          ? 'Ha lemondod, még egyszer jelentkezhetsz erre a meccsre.'
          : 'Ez a második lemondásod: utána erre a meccsre már nem jelentkezhetsz.',
    }
  }

  function confirmCancel() {
    const current = dialog.value
    if (current?.kind !== 'confirm') return
    const target = state.value.signUps.find((s) => s.id === current.signUpId)!
    cancel(state.value, target, tick())
    dialog.value = {
      kind: 'message',
      tone: current.late ? 'warn' : 'ok',
      text: current.late ? 'A lemondás sikeres.' : FREE_DONE_TEXT,
    }
  }

  function load(id: string) {
    const scenario = SCENARIOS.find((s) => s.id === id)
    if (!scenario) return
    scenarioId.value = id
    state.value = scenario.build()
    dialog.value = null
  }

  function refresh() {
    refreshed.value = true
    setTimeout(() => (refreshed.value = false), 1200)
  }

  return reactive({
    scenarioId,
    now: computed(() => state.value.now),
    me: computed(() => state.value.me),
    phase,
    closed,
    status,
    perPerson,
    attendeeCount,
    activeCount,
    waitCount,
    lists,
    mySignUp,
    myPosition,
    signUpBlock,
    guestBlock,
    dialog,
    refreshed,
    signUp,
    addGuest,
    askCancel,
    confirmCancel,
    closeDialog: () => (dialog.value = null),
    refresh,
    load,
  })
}

export type FakeMatch = ReturnType<typeof useFakeMatch>
