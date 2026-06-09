import { SOURCE_TYPES } from "./models.js";

const ERROR_PATTERNS = [
  /error[:\s]/i,
  /exception/i,
  /traceback/i,
  /failed/i,
  /cannot\s+/i,
  /undefined/i,
  /timeout/i,
  /拒绝访问|报错|异常|失败|无法|超时/
];

const README_PATTERNS = [
  /^#\s+/m,
  /installation|quick start|usage|features|api/i,
  /安装|快速开始|使用|特性|功能|贡献/
];

const TECH_KEYWORD_PATTERNS = [
  "React",
  "Vue",
  "Next.js",
  "Node.js",
  "TypeScript",
  "JavaScript",
  "Python",
  "Docker",
  "Kubernetes",
  "Redis",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Nginx",
  "Vite",
  "Webpack",
  "GitHub",
  "npm",
  "pnpm",
  "yarn",
  "pip",
  "HTTP",
  "API",
  "SDK",
  "CLI"
];

export function analyzeInput(rawText) {
  const text = normalizeWhitespace(rawText);
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const hasErrorSignal = ERROR_PATTERNS.some((pattern) => pattern.test(text));
  const hasReadmeSignal = README_PATTERNS.some((pattern) => pattern.test(text));

  const sourceType = hasErrorSignal && hasReadmeSignal
    ? SOURCE_TYPES.MIXED
    : hasErrorSignal
      ? SOURCE_TYPES.DEBUG_LOG
      : hasReadmeSignal
        ? SOURCE_TYPES.README
        : SOURCE_TYPES.UNKNOWN;

  const symptoms = extractSymptoms(lines);
  const techKeywords = extractTechKeywords(text);
  const solutionSteps = inferSolutionSteps(sourceType, symptoms, techKeywords);
  const coreProblem = inferCoreProblem(sourceType, symptoms, techKeywords, lines);

  return {
    sourceType,
    coreProblem,
    likelyAudience: inferAudience(sourceType, techKeywords),
    techKeywords,
    symptoms,
    rootCauses: inferRootCauses(symptoms, sourceType),
    solutionSteps,
    reusableAngles: inferAngles(sourceType, techKeywords),
    riskNotes: [
      "具体版本号、业务上下文和环境差异需要用户二次确认",
      "若原始日志被截断，根因只能作为排查假设"
    ]
  };
}

function normalizeWhitespace(text) {
  return String(text ?? "").replace(/\u0000/g, "").trim();
}

function extractSymptoms(lines) {
  const picked = [];
  for (const line of lines) {
    if (ERROR_PATTERNS.some((pattern) => pattern.test(line)) || /^[A-Z_]+:/.test(line)) {
      picked.push(line);
    }
    if (picked.length >= 5) break;
  }

  if (picked.length === 0 && lines.length > 0) {
    picked.push(lines[0]);
  }
  return picked;
}

function extractTechKeywords(text) {
  const keywords = new Set();
  for (const keyword of TECH_KEYWORD_PATTERNS) {
    const pattern = new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "i");
    if (pattern.test(text)) keywords.add(keyword);
  }

  const packageMatches = text.matchAll(/(?:from\s+['"]|import\s+['"]|require\(['"])([@a-z0-9._/-]+)/gi);
  for (const match of packageMatches) {
    if (match[1] && match[1].length > 2) keywords.add(match[1]);
    if (keywords.size >= 8) break;
  }

  return [...keywords].slice(0, 8);
}

function inferSolutionSteps(sourceType, symptoms, techKeywords) {
  const firstKeyword = techKeywords[0] ?? "项目";
  if (sourceType === SOURCE_TYPES.README) {
    return [
      `提炼 ${firstKeyword} 的核心功能和目标用户`,
      "补齐安装、配置、运行、验证四段式使用路径",
      "把 README 中的能力点翻译成具体使用场景",
      "给出适合平台读者收藏和转发的总结"
    ];
  }

  return [
    "先锁定完整报错堆栈中的第一条有效异常",
    `检查 ${firstKeyword} 相关依赖、版本、配置和运行环境`,
    "按最小复现方式逐项验证假设",
    "记录最终修复方式，并补充防复发检查清单"
  ];
}

function inferCoreProblem(sourceType, symptoms, techKeywords, lines) {
  const keywordText = techKeywords.length > 0 ? techKeywords.join(" / ") : "技术项目";
  if (sourceType === SOURCE_TYPES.README) {
    return `把 ${keywordText} 的 README 从功能说明改写成面向开发者的可传播内容`;
  }
  if (sourceType === SOURCE_TYPES.DEBUG_LOG || sourceType === SOURCE_TYPES.MIXED) {
    return symptoms[0]
      ? `围绕“${truncate(symptoms[0], 80)}”进行报错定位和解决方案包装`
      : `把 ${keywordText} 的报错材料整理成可搜索、可收藏、可传播的解决方案`;
  }
  return lines[0]
    ? `围绕“${truncate(lines[0], 80)}”提炼技术内容传播角度`
    : "输入为空，无法生成有效内容";
}

function inferAudience(sourceType, techKeywords) {
  if (sourceType === SOURCE_TYPES.README) {
    return "正在调研开源项目、准备接入工具的开发者";
  }
  if (techKeywords.some((word) => ["React", "Vue", "Next.js", "Vite", "Webpack"].includes(word))) {
    return "前端开发者、工程化实践者、被构建报错卡住的业务同学";
  }
  return "遇到相同报错、希望快速定位根因的一线开发者";
}

function inferRootCauses(symptoms, sourceType) {
  if (sourceType === SOURCE_TYPES.README) {
    return ["原文更偏功能罗列，缺少场景化叙事", "读者无法快速判断是否值得安装、收藏或转发"];
  }
  if (symptoms.some((line) => /module|package|dependency|依赖/i.test(line))) {
    return ["依赖缺失或版本不匹配", "包管理器缓存、锁文件或安装环境存在差异"];
  }
  if (symptoms.some((line) => /permission|access|eacces|拒绝访问/i.test(line))) {
    return ["运行权限不足", "文件路径或系统策略限制了读写访问"];
  }
  if (symptoms.some((line) => /timeout|network|连接|超时/i.test(line))) {
    return ["网络不可达或接口响应超时", "代理、DNS、服务端限流或本地防火墙需要排查"];
  }
  return ["环境、配置、依赖或调用顺序存在不一致", "需要结合完整日志验证真实根因"];
}

function inferAngles(sourceType, techKeywords) {
  const keyword = techKeywords[0] ?? "这个问题";
  if (sourceType === SOURCE_TYPES.README) {
    return [
      `${keyword} 到底解决了什么实际问题`,
      "从安装到跑通的最短路径",
      "哪些场景值得引入，哪些场景先别上"
    ];
  }
  return [
    `${keyword} 报错的快速自查清单`,
    "从现象到根因的排查路径",
    "把一次踩坑沉淀成团队知识库"
  ];
}

function truncate(value, maxLength) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 3)}...` : value;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
