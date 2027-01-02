# MatchQueue

A private web application for a group of friends who play one football match a week. It manages who signs up for the match, who waits for a place, and who cancels.

## Language

### The match and its sign-up period

**Match**:
The weekly football game, played on Tuesday, by default at 19:00, that users sign up for. One Match is created automatically each week. It stays on screen, finished or cancelled, until Friday 00:00, when the next Match replaces it with sign-up closed until Monday 08:00. Past Matches are readable only by the Admin.
_Avoid_: Event, game, round

**Match defaults**:
The location, start time, end time and Match price copied into every automatically created Match. The Admin changes them when the season changes (winter is more expensive than summer). A change also applies to the Match on screen if its Sign-up round has not started and the Admin has not edited that Match by hand.
_Avoid_: Settings, template

**Cancelled match**:
A Match that is not played, because it has fewer than 10 players on the Attendee list when it starts or because of a Call-off (Hungarian: "Elmaradt"). Nobody who signed up has a Sanction for it; the Pass holders pay the Match price, outside the app. Not to be confused with a Cancelled sign-up.
_Avoid_: Called-off match, void match

**Call-off**:
The Admin cancelling the Match on screen before it starts, with a reason that everyone sees. It stops sign-up and cancellation. The Admin can undo it until the Match's start time, which restores everything as it was, Sanctions included.
_Avoid_: Match deletion

**Match price**:
The total cost of the pitch for one Match. It is final once the Match starts.
_Avoid_: Fee, rent

**Price per person**:
The Match price divided by the number of players on the Attendee list plus the Sanctions that have not been lifted, rounded up to a whole forint. It changes whenever players join or cancel, and the screen says so. It is final once the Match starts.
_Avoid_: Share, fee

**Sign-up round**:
The period in which one Match accepts sign-ups, from Monday 08:00 until the Match starts on Tuesday.
_Avoid_: Round (alone), registration period

**Pass window**:
The first part of the Sign-up round, Monday 08:00 to 11:59:59, in which only Pass holders may sign up (with the Goalkeeper exception).
_Avoid_: Early window, priority window

**Goalkeeper exception**:
The permission for a Goalkeeper without a Monthly pass to sign up during the Pass window while the Goalkeepers already signed up plus the Pass-holder Goalkeepers not yet signed up are fewer than two. It does not apply to Flexible goalkeepers.

**Open window**:
The rest of the Sign-up round, from Monday 12:00 until the Match starts, in which any Active user may sign up.
_Avoid_: Public window, general window

### People

**User**:
A person with a MatchQueue account, created by signing in with Google and registering.
_Avoid_: Member, account

**Active user**:
A User whose registration the Admin has approved.
_Avoid_: Approved member, verified user

**Applicant**:
A person who has submitted the registration form and is waiting for the Admin's decision. An Applicant sees nothing of the Match or of other Users.
_Avoid_: Pending user, candidate

**Rejection**:
The Admin turning down an Applicant. It always creates a Block.
_Avoid_: Refusal, denial

**Removal**:
The Admin deleting a User, with or without a Block. Their Sign-up for a Match that has not started is cancelled without a Sanction, the Guests they signed up stay, and their name is replaced everywhere by "Törölt felhasználó".
_Avoid_: Deactivation, ban

**Block**:
A lasting bar on registering with a given Google account, created by a Rejection or optionally by a Removal, until the Admin lifts it.
_Avoid_: Ban, blacklist

**Admin**:
The single maintainer of the site, who approves registrations, manages passes and can remove users.
_Avoid_: Administrator, owner, moderator

**Nickname**:
The unique display name a User chooses (Hungarian: "Becenév"). It starts as the Google name, can be changed, and is 2 to 20 characters long.
_Avoid_: Username, display name

**Guest**:
A person without an account who is signed up by a User, by name only.
_Avoid_: Outsider, external player, non-user

### Roles

**Role**:
What a person plays: Goalkeeper, Flexible goalkeeper or Field player.
_Avoid_: Position, type

**Goalkeeper**:
A person who only plays in goal (Hungarian: "Kapus").
_Avoid_: Keeper

**Flexible goalkeeper**:
A person who plays in goal or in the field (Hungarian: "Kapus vagy akár mezőnyjátékos"). Does not count toward the Goalkeeper limit.
_Avoid_: Hybrid, substitute keeper

**Field player**:
A person who plays outside the goal (Hungarian: "Mezőnyjátékos").
_Avoid_: Outfield player

**Goalkeeper limit**:
At most two Goalkeepers may be on the Attendee list of one Match.

### Passes

**Monthly pass**:
An entitlement that gives a User access during the Pass window. It does not guarantee a place.
_Avoid_: Subscription, membership

**Pass holder**:
A User the Admin has marked as holding a Monthly pass. Payment for the pass happens outside the app.
_Avoid_: Member, subscriber

**Marking**:
The Admin marking a User as a Pass holder, or removing that mark, at any time. There is no pause: a holder who has not paid on time is unmarked, and marked again once they pay. Removing the mark takes effect immediately, even during the Pass window; if it happens during the Pass window, it also cancels the person's Sign-up made in that window, unless they signed up as a Goalkeeper. Adding the mark applies from the next Sign-up round.
_Avoid_: Pausing, suspending, activating

### Sign-ups and the lists

**Sign-up**:
One entry for one person on one Match, stamped with the time it was made and keeping the Role the person had then. A person has at most one active Sign-up per Match.
_Avoid_: Registration (that is for accounts), booking, entry

**Attendee list**:
The Sign-ups that hold one of the 14 places, in order of sign-up time.
_Avoid_: Player list, roster, confirmed list

**Waitlist**:
Active Sign-ups that do not hold a place, in order of sign-up time. The list is unlimited in principle but a Match accepts at most 20 active Sign-ups, Guests included.
_Avoid_: Queue, reserve list

**Promotion**:
A waitlisted Sign-up moving onto the Attendee list when a place becomes free. A Goalkeeper is not promoted while that would exceed the Goalkeeper limit; such a Goalkeeper keeps their place in the Waitlist. Each freed place causes at most one Promotion. The promoted Sign-up keeps its original sign-up time.
_Avoid_: Move-up, upgrade

**Cancelled sign-up**:
A Sign-up that was withdrawn by its person, by the User who signed up the Guest, by the Admin, by the Removal of its User, or by the removal of a Pass holder's mark. It stays visible, struck through, with the time of cancellation and, when it was not withdrawn by the person or their adder, the reason.
_Avoid_: Deleted sign-up, removed entry

**Cancellation limit**:
A User can cancel their own Sign-up at most twice per Match, and cannot sign up for that Match again after the second time. Cancellations made by the Admin or by removing a Pass holder's mark do not count.
_Avoid_: Cancel quota

**Guest limit**:
A User can sign up at most 6 Guests per Match. Cancelled Guest Sign-ups count toward it.
_Avoid_: Guest quota

**Standby cut-off**:
Two hours before the Match starts, so Tuesday 17:00 by default. Before it, a promoted player must attend. A player promoted after it is not obliged to attend ("A megjelenés nem kötelező") and may always cancel freely.
_Avoid_: Deadline

### Cancelling and consequences

**Free cancellation**:
A cancellation that carries no Sanction: any cancellation before Tuesday 12:00, a cancellation from the Waitlist at any time, one by a player promoted after the Standby cut-off, or one after Tuesday 12:00 that leaves at least 12 players on the Attendee list once any Promotion has happened.
_Avoid_: Penalty-free cancel

**Late cancellation**:
A cancellation from Tuesday 12:00 that is not a Free cancellation: it leaves fewer than 12 players on the Attendee list once any Promotion has happened, and carries a Sanction. It makes no difference whether the person, the User who signed up the Guest, or the Admin cancels. A Removal is never a Late cancellation.
_Avoid_: No-show

**Sanction**:
The obligation to pay the Price per person after a Late cancellation, as if the person had played. For a Guest, it falls on the User who signed them up. Everyone can see it on the Cancelled sign-up. It is paid outside the app. It lapses if the Match becomes a Cancelled match.
_Avoid_: Fine, penalty

**Lifting a Sanction**:
The Admin releasing someone from one Sanction, for example for force majeure or because they found a replacement. The app never decides by itself that a replacement was found. Lifting one after the Match has started does not change the Price per person.
_Avoid_: Waiver, pardon
