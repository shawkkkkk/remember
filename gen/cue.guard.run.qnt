// GENERATED from spec/cue/index.md. Drives the spec's transitions, laws and definitions for simulation.
module cue_run {
  import cue as M from "./cue"
  type Out = Nothing | Out_another(M::Board) | Out_home(M::Board) | Out_sometimesAsk(bool) | Out_stepReplayDoesNotAdvance(bool) | Out_replay(M::Board) | Out_setToday(M::Board) | Out_expire(M::Board) | Out_canAnnounceVisit(bool) | Out_announceVisit(M::Board) | Out_alwaysStaleVisitIsSilent(bool) | Out_stepExpiryInvalidates(bool)
  var outcome: Out
  var state: M::Board
  var prev: M::Board
  var moved: bool
  var last: str
  var lawsHold: bool
  action init = all { state' = M::initial, prev' = M::initial, moved' = false, last' = "", lawsHold' = true, outcome' = Nothing }
  action another = all { state' = M::another(state), prev' = state, moved' = true, last' = "another", lawsHold' = lawsHold, outcome' = outcome }
  action home = all { state' = M::home(state), prev' = state, moved' = true, last' = "home", lawsHold' = lawsHold, outcome' = outcome }
  action replay = all { state' = M::replay(state), prev' = state, moved' = true, last' = "replay", lawsHold' = lawsHold, outcome' = outcome }
  action setToday = all { state' = M::setToday(state), prev' = state, moved' = true, last' = "setToday", lawsHold' = lawsHold, outcome' = outcome }
  action expire = all { state' = M::expire(state), prev' = state, moved' = true, last' = "expire", lawsHold' = lawsHold, outcome' = outcome }
  action announceVisit = all { M::canAnnounceVisit(state), state' = M::announceVisit(state), prev' = state, moved' = true, last' = "announceVisit", lawsHold' = lawsHold, outcome' = outcome }
  action eval_another = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_another(M::another(state)) }
  action eval_home = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_home(M::home(state)) }
  action eval_sometimesAsk = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_sometimesAsk(M::sometimesAsk(state)) }
  action eval_stepReplayDoesNotAdvance = { nondet via = Set("another", "home", "replay", "setToday", "expire", "announceVisit").oneOf() all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_stepReplayDoesNotAdvance(M::stepReplayDoesNotAdvance(prev, via, state)) } }
  action eval_replay = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_replay(M::replay(state)) }
  action eval_setToday = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_setToday(M::setToday(state)) }
  action eval_expire = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_expire(M::expire(state)) }
  action eval_canAnnounceVisit = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_canAnnounceVisit(M::canAnnounceVisit(state)) }
  action eval_announceVisit = all { M::canAnnounceVisit(state), state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_announceVisit(M::announceVisit(state)) }
  action eval_alwaysStaleVisitIsSilent = all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_alwaysStaleVisitIsSilent(M::alwaysStaleVisitIsSilent(state)) }
  action eval_stepExpiryInvalidates = { nondet via = Set("another", "home", "replay", "setToday", "expire", "announceVisit").oneOf() all { state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_stepExpiryInvalidates(M::stepExpiryInvalidates(prev, via, state)) } }
  action step = any { another, home, replay, setToday, expire, announceVisit }
  action probe = any { any { another, home, replay, setToday, expire, announceVisit }, any { eval_another, eval_home, eval_sometimesAsk, eval_stepReplayDoesNotAdvance, eval_replay, eval_setToday, eval_expire, eval_canAnnounceVisit, eval_announceVisit, eval_alwaysStaleVisitIsSilent, eval_stepExpiryInvalidates } }
  val inv = and { lawsHold, M::alwaysStaleVisitIsSilent(state), (not(moved) or M::stepReplayDoesNotAdvance(prev, last, state)), (not(moved) or M::stepExpiryInvalidates(prev, last, state)), true }
  val never_sometimesAsk = inv and not(M::sometimesAsk(state))
  val never_allows_canAnnounceVisit = inv and not(Set("announceVisit").contains(last)) and match outcome { | Out_canAnnounceVisit(r) => not(r) | _ => true }
  val never_refuses_canAnnounceVisit = inv and match outcome { | Out_canAnnounceVisit(r) => r | _ => true }
  action eval_canAnnounceVisit__0 = all { M::canAnnounceVisit(state), state' = state, prev' = prev, moved' = moved, last' = last, lawsHold' = lawsHold, outcome' = Out_canAnnounceVisit(M::canAnnounceVisit(state)) }
  action eval_canAnnounceVisit__1 = any { step, eval_canAnnounceVisit__0 }
}
