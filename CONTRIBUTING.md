# Developing Remember

For every user-facing change, update the design notebook before release. A study about speech or aging is not evidence that a specific button or timer is effective.

1. Define one task in the person's own terms and what a failed attempt would look like.
2. Look for recent primary evidence about that task. Record the search date, links, population, setting, and what was actually measured. Label adjacent evidence, accessibility guidance, and engineering safeguards separately. Say when there is no direct evidence.
3. Look separately for accounts from people living with dementia and from care partners. Include disagreement, accessibility needs, and whether the feedback comes from published work or a Remember session. Do not speak for either group or treat a proxy as the person's own view.
4. Write down what changed as a result, what was deliberately not added, and what remains uncertain. Give users control where preferences differ. Do not ship every popular request.
5. Test the complete task and recovery with fictional information, including denied permissions, failed storage, large text, and audio off. Keep an honest record of which browsers and devices were tested.
6. Name the next usability question. Before claiming a benefit, observe people using the feature with appropriate consent and institutional guidance. Do not put recordings or identifiable participant data in this repository.

## This release: a note fails to save

**Review date:** December 6, 2026. The evidence is related, not a trial of failed-save warnings.

| Source and perspective | What it changes here |
| --- | --- |
| [Cannings et al., home prompting experiments with people with dementia and interviews with care partners](https://aging.jmir.org/2024/1/e56055) | Spoken instructions helped with the tested daily activities; prompts sometimes still needed a care partner. Offer a repeatable explanation in words, not just a beep. |
| [2026 participatory design study of a quality-of-life questionnaire](https://jopm.jmir.org/2026/1/e87565) | Participants disliked the prototype's voice in that context, while some saw value for people who struggle to read. Keep written feedback and make automatic speech optional. |
| [2026 interviews with caregivers about digital assistive technology](https://humanfactors.jmir.org/2026/1/e80614) | Caregivers described complexity and troubleshooting as burdens. Give one prominent recovery action instead of asking the person to troubleshoot browser settings. These are caregiver accounts, not patient preferences. |
| [W3C cognitive accessibility guidance](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o4p10-status-feedback/) | State the outcome of an action. Read-back verification and retaining a draft are engineering safeguards, not clinical findings. |

**Proposed usability check, not yet conducted:** With a fictional note and a consenting participant, simulate a failed save. Ask “Where is your note now?” and “What would you do next?” Observe whether they can distinguish a temporary draft from a saved note and recover without dictating it again. Ask separately what the person and their care partner would change. No automated analytics.
