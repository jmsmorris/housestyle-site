<!-- Target keyword: AI style guide checker (suggested; search volume not checked) -->
<!-- Funnel stage: Using your guide -->

# My Style Guide Runs Almost 90 Pages. The AI Checker Still Got It Wrong.

I built an AI agent to check writing against our in-house style guide, which runs almost 90 pages. The first check was good. It was also wrong in ways I hadn't expected.

## What version one got wrong

Version one made more than ten errors in a two-page document. These are rough counts, not a controlled test, but the pattern was clear.

Some errors were misses. The agent let through a rule about when to use "chairs" and when to use "co-chairs." That rule is syntactically less clear than most of the guide, and a tool has no colleague down the hall to ask. I didn't rewrite the rule. I changed how the agent approached the guide.

Others were phantom issues. The agent misread a rule and flagged a problem that wasn't there. I'd rather not spend a review chasing flags that lead nowhere.

## Why a guide for people doesn't carry over

A new writer picks up the house habits over months. A tool gets the text, all of it, at once. Researchers who tested ten models with up to ten instructions at a time found that following every instruction together got harder as the count rose, even when each one on its own was handled well ([study](https://arxiv.org/pdf/2509.21051)). A guide of almost 90 pages holds far more than ten.

## What fixed it

Four changes did most of the work.

- **Splitting the guide.** Different sub-agents check different areas, so no single pass carries every rule.
- **Multiple passes.** Each pass has a narrower job than the one before it.
- **Reading word by word.** In the version that worked, each sub-agent reads every word individually and judges it against the surrounding context. That fits a rule like the one for "chairs" and "co-chairs," where the usage depends on the sentence around it.
- **Hard gates.** These are mechanical checks that don't ask the model to judge anything. One looks for double vowels that our guide says to hyphenate, so "co-ordinated," not "coordinated."

I also tightened the directions with every version.

PostHog describes a similar split in its handbook: a prose linter catches the mechanical rules, and a language model helps fix what the linter finds ([PostHog](https://posthog.com/handbook/wizard-and-docs/vale.md)).

## What the numbers say

By version five, the agent made fewer than one error for every ten documents it read. The two figures aren't measured in the same units (errors in one document, then across ten), so they show direction, not a precise drop.

## How it's used now

Today the agent outputs a table. Each row gives where the error is, the sentence it sits in, and the style guide rule it breaks, so a person can check every flag against the guide. Anyone in the organization can run it. A human writer still gives final sign-off on anything sent as the organization rather than as an individual employee.

## Where I'd start

If you're about to hand your guide to an AI, don't hand it over as one block. Sort the rules a checker can enforce from the ones that need judgment. Split the judgment rules into areas, and have the checker read in context. Expect the first version to miss things, and plan for a person to make the final call.

The free [Style Guide Starter Template](../free-template/index.html) covers voice, terminology, and formatting basics. If you want a guide your team and your tools can both follow, [Housestyle Co. can build it](../pricing/index.html).
