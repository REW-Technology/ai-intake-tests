// Explorbot config for the AI Intake Portal.
// Uses the REW OpenAI-compatible endpoint (same one opencode uses), not a public API.

import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

const rew = createOpenAICompatible({
  name: 'rew',
  baseURL: 'https://inference.rewtechnology.com/v1',
  apiKey: process.env.REW_API_KEY,
});

const config = {
  web: {
    // local Vite frontend; proxies /api and /actuator to the backend on :8080
    url: 'http://127.0.0.1:5173',
  },

  dirs: {
    // Existing functionality collected from this repo's test cases, used by the Planner as an app spec.
    spec: 'spec',
  },

  ai: {
    model: rew('Special'),
    visionModel: rew('Special'),
    agenticModel: rew('Special'),
    // Heavy pages (request detail) overflow the default 16k output; give the model more room.
    config: { maxOutputTokens: 32768 },
  },

  reporter: {
    html: true,
    markdown: true,
    runGroup: new Date().toISOString().slice(0, 10),
  },
};

export default config;
