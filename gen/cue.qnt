module cue { // # One answer at a time

// ## Story: Recover when the first clue does not help

// > I want a different clue, without a memory test or having to explain what went wrong.

// ### A second clue leads to a human-help suggestion, never a made-up third location

// ```quint
type Position = First | Second | Ask
type Board = { position: Position, fresh: bool }
pure val initial: Board = { position: First, fresh: false }
pure def another(s: Board): Board = { ...s, position: if (s.position == First) Second else Ask }
pure def home(s: Board): Board = { ...s, position: First }
pure def sometimesAsk(s: Board): bool = s.position == Ask
pure def stepReplayDoesNotAdvance(before: Board, via: str, after: Board): bool = (via != "replay") or before == after
pure def replay(s: Board): Board = s
// ```

// ### An expired visit must not be spoken as today's plan

// The adapter compares the plan's local calendar date with the tablet's local date before every display or playback. The model abstracts that comparison as a freshness flag.

// ```quint
pure def setToday(s: Board): Board = { ...s, fresh: true }
pure def expire(s: Board): Board = { ...s, fresh: false }
pure def canAnnounceVisit(s: Board): bool = s.fresh
pure def announceVisit(s: Board): Board = s
pure def alwaysStaleVisitIsSilent(s: Board): bool = s.fresh or not(canAnnounceVisit(s))
pure def stepExpiryInvalidates(before: Board, via: str, after: Board): bool = (via != "expire") or not(after.fresh)
// ```

}
