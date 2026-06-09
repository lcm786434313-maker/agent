# Tech Content Agent

运营的生产力外挂：把混乱 Debug 日志或生硬 GitHub README，自动转成不同平台爱看的技术内容。

## What It Does

Tech Content Agent runs a small prompt-style workflow:

1. 诊断输入：识别是报错日志、README，还是混合材料。
2. 提炼素材：抽取症状、关键词、可能根因、目标读者和传播角度。
3. 平台改写：一次生成三套文案。
4. 质量检查：检查标题、结构、平台特征是否达标。

Generated outputs:

- CSDN：标题带 SEO 关键词的“保姆级报错解决指南”
- 稀土掘金：结构化、可收藏的深度技术解析
- 小红书：提取“打工人提效”情绪价值的短文案和分镜脚本

## Quick Start

Requirements:

- Node.js 20+

Run without any API key:

```bash
npm install
npm run demo
```

The demo writes:

```text
examples/demo-output.md
```

Use your own file:

```bash
node ./src/cli.js --input ./examples/readme-snippet.md
```

Generate JSON for downstream automation:

```bash
node ./src/cli.js --input ./examples/debug-log.txt --format json
```

Read from stdin:

```bash
Get-Content ./examples/debug-log.txt | node ./src/cli.js --stdin
```

## Optional OpenAI Mode

Offline mode is the default so demos and CI can run without secrets. To use a real model:

```bash
cp .env.example .env
```

Set `OPENAI_API_KEY`, then run:

```bash
OPENAI_API_KEY=sk-... node ./src/cli.js --input ./examples/debug-log.txt --provider openai
```

You can override the model:

```bash
node ./src/cli.js --input ./examples/debug-log.txt --provider openai --model gpt-4.1-mini
```

## CLI

```text
tech-content-agent --input <file> [--output <file>] [--format markdown|json] [--provider offline|openai]
tech-content-agent --stdin [--output <file>]
```

## Project Structure

```text
src/
  analyzer.js     input diagnosis and signal extraction
  workflow.js     agent pipeline orchestration
  platforms.js    CSDN, Juejin, Xiaohongshu renderers
  prompts.js      prompts used by the OpenAI provider
  providers.js    offline and OpenAI providers
  quality.js      output quality checks
  cli.js          command line interface
docs/
  workflow.md     workflow design notes
examples/
  debug-log.txt
  readme-snippet.md
tests/
  workflow.test.js
```

## Why This Is Useful

The key idea is not “one giant prompt writes everything.” The product value sits in the workflow:

- CSDN cares about search intent and direct answers.
- Juejin cares about structured reasoning and reusable engineering insight.
- Xiaohongshu cares about emotional resonance, workplace efficiency, and visual storytelling.

That difference is encoded as platform-specific strategy, output schema, and quality checks.

## Roadmap

- Add web UI for editing each platform card.
- Add WeChat Official Account, Zhihu, and Bilibili output modes.
- Add retrieval from official docs and GitHub issues.
- Add hallucination-risk scoring.
- Add batch mode for content operation pipelines.

## License

MIT
