# PROTOTYPE: Match screen (issue #4)

Throwaway code. It answers one question: how should the Match screen look and behave on a phone?

Run `npm run dev` in `frontend/` and open `/?variant=A`, `B` or `C`. The pink-bordered bar at the
bottom switches variant and scenario. It is not part of any design.

| Variant | Idea |
| ------- | ---- |
| A, Névsor | The ordered list is the page; actions stay at the bottom; dialogs in the middle. |
| B, Helyek | The 14 places are tiles; you tap a free one; dialogs slide up from the bottom. |
| C, Az én helyem | Your own status and one big button first; names after; no pop-ups. |

State lives in memory (`fakeMatch.ts`) and resets on reload or scenario change. The fake follows the
rules agreed on issue #3 only as far as the screens need; it is not the backend design.

New Hungarian texts are drafts for issue #8. The "Szabályok" link target is a placeholder.

Verdict: **B**, with these changes (now applied): Pályadíj next to the price per person; heading
"Játékosok"; Flexible goalkeepers get a blue "(kapus)" tag; a half-height "Szabályok" link; the
wording "fizető bérletesek", "bárki" and "Jelentkezek". It also led to two new rules, recorded in
`GLOSSARY.md`: the Cancellation limit and the Guest limit. A is the list-first and C the me-first
alternative that were not chosen.
