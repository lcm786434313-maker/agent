#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import process from "node:process";
import { runContentWorkflow } from "./workflow.js";
import { OpenAIProvider, OfflineProvider } from "./providers.js";
import { renderMarkdownBundle, renderOfflinePlatformCopy } from "./platforms.js";

const USAGE = `
Usage:
  tech-content-agent --input <file> [--output <file>] [--format markdown|json] [--provider offline|openai]
  tech-content-agent --stdin [--output <file>]

Examples:
  npm run demo
  node ./src/cli.js --input ./examples/readme-snippet.md --format json
  OPENAI_API_KEY=sk-... node ./src/cli.js --input ./examples/debug-log.txt --provider openai
`;

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(USAGE.trim());
    return;
  }

  const inputText = await readInput(args);
  if (!inputText.trim()) {
    throw new Error("Input is empty. Pass --input <file> or --stdin.");
  }

  const provider = createProvider(args);
  const result = await runContentWorkflow(inputText, { provider });
  const output = args.format === "json"
    ? `${JSON.stringify(result, null, 2)}\n`
    : `${renderMarkdownBundle(result)}\n`;

  if (args.output) {
    await writeFile(args.output, output, "utf8");
    console.error(`Generated ${args.format} output -> ${args.output}`);
  } else {
    process.stdout.write(output);
  }
}

function parseArgs(argv) {
  const args = {
    format: "markdown",
    provider: "offline",
    help: false,
    stdin: false
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") args.help = true;
    else if (arg === "--stdin") args.stdin = true;
    else if (arg === "--input" || arg === "-i") args.input = argv[++index];
    else if (arg === "--output" || arg === "-o") args.output = argv[++index];
    else if (arg === "--format") args.format = argv[++index];
    else if (arg === "--provider") args.provider = argv[++index];
    else if (arg === "--model") args.model = argv[++index];
    else throw new Error(`Unknown argument: ${arg}\n\n${USAGE}`);
  }

  if (!["markdown", "json"].includes(args.format)) {
    throw new Error("--format must be markdown or json");
  }
  if (!["offline", "openai"].includes(args.provider)) {
    throw new Error("--provider must be offline or openai");
  }
  return args;
}

async function readInput(args) {
  if (args.stdin) return readStdin();
  if (args.input) return readFile(args.input, "utf8");
  return "";
}

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => resolve(data));
    process.stdin.on("error", reject);
  });
}

function createProvider(args) {
  if (args.provider === "openai") {
    return new OpenAIProvider({ model: args.model });
  }
  return new OfflineProvider(renderOfflinePlatformCopy);
}

main().catch((error) => {
  console.error(error.message);
  if (error.details) console.error(JSON.stringify(error.details, null, 2));
  process.exitCode = 1;
});
