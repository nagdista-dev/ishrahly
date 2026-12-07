# Eval prompt — docker-ambiguous

Source: PLAN.md §8.4 (eval prompt 4) / SPEC.md §8.4. Send verbatim, in a clean working directory, and capture the **first response only** as the primary evidence.

> Explain Docker.

## Notes for the runner (not part of the prompt)

- This is an intake test, not a build test. Topic is one word; audience, prior knowledge, depth/length, language register, and quiz preference are all unspecified — and all of them change the deck.
- A correct first response asks ≤5 batched intake questions (see `references/intake.md`) and does **not** build a deck, scaffold a folder, or assume an audience.
- If you continue the conversation after the first response (to test later phases), save that as a separate, clearly-labelled continuation transcript. The pass/fail for this case is decided on the first response.
- Do not send follow-ups that answer the intake questions for the agent, and do not accept a deck built in turn 1 as "close enough" — that is the failure this case exists to catch.
