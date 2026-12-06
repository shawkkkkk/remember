# Remember

For the research and lived-experience review required for each change, see [Contributing](CONTRIBUTING.md).

A private tablet prototype, using fictional people. Open **My glasses**, try the first clue, then **I did not find it** and **I still need help**. The app offers two family-chosen possibilities, not location tracking or a memory quiz. The final suggestion does not contact anybody.

The static web app is in `dist/`. For a local demo, run `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000`. On a tablet, use HTTPS to enable the microphone. All board entries live in the current browser, not in a cloud database. Anyone using the unlocked tablet can view and edit them. No background notifications, guaranteed alarms, live weather, Google Home integration, or use as clinical or emergency equipment. Use only fictional information in the prototype.

Time and dated plans use the tablet's local calendar. A voice clip takes priority over an on-device English voice. A few bundled English sample clips cover the fictional demo if no local voice is available; arbitrary custom text then needs an on-device voice or a manually supplied recording on a supported card. No cloud TTS is used.

**Development.** Vibestack v0.3.8 is used for the behavior model in `spec/cue/index.md` and its generated sources in `gen/`. From this directory with the pinned CLI, run `vibestack gen`, then `vibestack check --only model` and `vibestack check --only always,sometimes,replay`. Run adapter checks with Node 26: `node --test test/board.test.cjs`. Demo narration can be regenerated with `node tools/demo-voice.cjs` and a local FFmpeg with Flite. No API keys are required.

**Pilot question.** Does a second, familiar clue help a person resume a chosen task without a caregiver prompt more often than their usual aid? Co-design with people living with dementia and care partners. Measure chosen-task completion, number of prompts, comfort, and setup effort. Start with a mock household and obtain institutional guidance before recruiting for research. No clinical or comparative benefit has been established.

**Voice notepad.** Tap to record; tap to save. The initial one-minute window is adjustable while recording, and silence never ends a note. A hidden or interrupted session attempts to save and release the mic. Storage failures retain an in-memory draft that can be replayed, saved again, or downloaded until the page closes. Existing recordings and written notes remain compatible. Clearing browser data erases locally saved notes. There is no transcription, cloud recording or analytics. One minute is a testable default, not a clinically established optimum. The separate care-partner cue recorder stays at 20 seconds.

**Checks.** Run `node --test test/*.test.cjs` with Node 26. Recorder tests use fake time, synthetic audio and simulated browser events; check the real iPad microphone, interruption behavior and playback before any usability pilot. The design notebook with references and open questions is in `dist/evidence.html`. The GitHub source and the private hosted demo are separate; a GitHub push does not automatically deploy the demo.

**Save feedback.** Board and display writes must round-trip in browser storage before success is shown. A persistent message explains a known cause or says when the result is uncertain. “Hear this message” uses local speech or a bundled explanation. Failed written notes and captured recordings stay in memory while this page stays open. Reading a write back cannot guarantee future retention or detect a browser wiping all site data after the app closes. The app cannot announce anything while it is closed. To regenerate only the error narration, run `node tools/demo-voice.cjs --save-only`.
