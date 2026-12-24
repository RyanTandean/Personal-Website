---
title: EV charging simulation
context: research · 2026
order: 1
stack: [Python, NumPy]
marginNote: Multi-day runs went from impractical to routine.
figure:
  type: runtime
  caption: Runtime for one simulated day, before and after the rewrite.
  beforeMinutes: 25
  afterMinutes: 0.9
  afterLabel: "< 1 min"
  scribble: "← about 25× faster"
---

A charging-behaviour simulation for the transportation research group. I cut the single-day runtime from about 25 minutes to under one, then extended it into a multi-day loop that runs until results converge and still finishes in under a minute.
