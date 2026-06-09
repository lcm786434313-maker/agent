# Workflow Design

This project intentionally keeps the agent workflow small and inspectable.

## Pipeline

1. Diagnose input
   - Classify source as debug log, README, mixed, or unknown.
   - Extract symptoms, technical keywords, likely audience, possible causes, and reusable content angles.

2. Build platform strategy
   - CSDN: searchable problem solving.
   - Juejin: structured technical analysis.
   - Xiaohongshu: workplace productivity and short-form storytelling.

3. Generate platform copy
   - Offline provider renders deterministic Markdown.
   - OpenAI provider sends the same structured diagnosis into platform prompts.

4. Quality check
   - Ensure non-empty output.
   - Ensure Markdown title exists.
   - Ensure each platform keeps its expected structure.

## Why Offline Mode Exists

Offline mode makes the repository easy to demo, test, and run in CI without secrets. It also makes the product logic visible: the value is not only one prompt, but the workflow that turns messy technical input into platform-native content.

## Extension Ideas

- Add more platforms such as WeChat Official Account, Zhihu, Bilibili, or Twitter/X.
- Add a retrieval step for official docs and issue references.
- Add a web UI with editable cards for each platform output.
- Save each generation as a content operation record.
- Add scoring for SEO keywords, title click-through risk, and technical hallucination risk.
