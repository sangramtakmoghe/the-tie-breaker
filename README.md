# The Tie Breaker

**Live Demo:** [Try The Tie Breaker](https://the-tie-breaker-7792.ai.studio)

**The Tie Breaker** is a full-stack AI decision assistant built with React, TypeScript, and the Gemini API. It helps turn difficult choices into clear decisions through structured comparisons, SWOT analysis, and follow-up stress testing.

## Features

- **Structured Comparisons:** Break down competing options side-by-side against clear criteria.
- **SWOT Analysis:** Evaluate Strengths, Weaknesses, Opportunities, and Threats for your choices.
- **Follow-Up Stress Testing:** Challenge your assumptions and probe edge cases with interactive follow-up prompts.
- **Full-Stack Architecture:** Combines a modern React + TypeScript frontend (powered by Vite) with a TypeScript backend (`server.ts`).

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** TypeScript (`server.ts`)
- **AI Integration:** Google Gemini API

## Project Structure

```text
the-tie-breaker/
├── src/               # Frontend source code
├── .env.example       # Environment variable template
├── .gitignore         # Git ignore rules
├── index.html         # Application entry HTML
├── metadata.json      # Project metadata
├── package.json       # Dependencies and scripts
├── server.ts          # Backend server entry point
├── tsconfig.json      # TypeScript configuration
└── vite.config.ts     # Vite configuration
