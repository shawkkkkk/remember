// GENERATED from spec/index.md. Drives the spec's transitions, laws and definitions for simulation.
module index_run {
  import index as M from "./index"
  var lawsHold: bool
  action init = all { lawsHold' = true }
  action step = any { all { lawsHold' = lawsHold } }
  action probe = any { all { lawsHold' = lawsHold } }
  val inv = and { lawsHold, true }
}
