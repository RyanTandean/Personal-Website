---
title: MoodNest
context: CXC 2026 AI hackathon
order: 2
stack: [React, FastAPI, Gemini, ElevenLabs, Three.js]
links:
  - label: Devpost
    href: https://devpost.com/software/moodnest-c8deml
figure:
  type: pipeline
  caption: How a spoken sentence becomes a lighting change.
  scribble: "↑ hackathon build, rough around the edges"
  steps:
    - label: input
      text: Voice clip from the browser
    - label: classify
      text: Gemini 2.5 Flash-Lite → happy, sad, angry, neutral
    - label: map
      text: Mood → light colour, intensity, music
    - label: render
      text: 3D room (React Three Fiber) + ElevenLabs reply
---

Speak to it and it guesses your mood, then changes the lighting and music in a 3D apartment to match. Built to explore smart homes that respond to how you feel rather than waiting for commands.
