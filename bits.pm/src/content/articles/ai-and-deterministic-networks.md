---
title: 'AI is probabilistic. Networks must be deterministic.'
summary: 'Why trustworthy AI-assisted infrastructure depends on engineering discipline.'
kind: insights
slug: ai-and-deterministic-networks
status: draft
author: Patrick Mosimann
tags: [AI, Network as Code, Automation]
featured: true
---

Draft outline for owner review. No results or measurements are claimed here.

## The question

A language model produces plausible output, not guaranteed output. A network change has to behave the same way every time it is applied. How do the two meet without lowering the bar for operations?

## A change pipeline, step by step

1. AI proposes a change.
2. Git records the intent.
3. CI/CD validates the change.
4. A human or an approved policy authorises deployment.
5. Automation executes the change.
6. Post-change checks verify the outcome.

The model is useful in step 1. Every later step is ordinary, reviewable engineering.

## Where determinism stops

Deterministic tooling does not guarantee deterministic outcomes. Device state, API behaviour and external dependencies can all vary between runs, which is why verification after the change matters as much as validation before it.

## To write

- A concrete, publicly shareable example, with real results only.
- Credit for collaborators and teams who contributed to the joint work.
