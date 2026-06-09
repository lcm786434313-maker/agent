import { PLATFORM_NAMES } from "./models.js";
import { SOURCE_TYPES } from "./models.js";

export const PLATFORMS = ["csdn", "juejin", "xiaohongshu"];

export function renderOfflinePlatformCopy(platform, diagnosis) {
  const renderers = {
    csdn: renderCsdn,
    juejin: renderJuejin,
    xiaohongshu: renderXiaohongshu
  };
  return renderers[platform](diagnosis);
}

export function renderMarkdownBundle(result) {
  const sections = [
    "# 全平台技术内容转化结果",
    "",
    "## 输入诊断",
    "",
    `- 类型：${result.diagnosis.sourceType}`,
    `- 核心问题：${result.diagnosis.coreProblem}`,
    `- 目标读者：${result.diagnosis.likelyAudience}`,
    `- 技术关键词：${result.diagnosis.techKeywords.join("、") || "待补充"}`,
    "",
    "## 生成文案"
  ];

  for (const platform of PLATFORMS) {
    sections.push("", `### ${PLATFORM_NAMES[platform]}`, "", result.outputs[platform].content.trim());
  }

  sections.push("", "## 质检结果", "");
  for (const check of result.qualityChecks) {
    sections.push(`- ${check.ok ? "OK" : "TODO"} ${check.platform}: ${check.message}`);
  }
  return sections.join("\n");
}

function renderCsdn(diagnosis) {
  const keyword = firstKeyword(diagnosis);
  const symptom = firstSymptom(diagnosis);
  if (diagnosis.sourceType === SOURCE_TYPES.README) {
    return [
      `# ${keyword} 项目上手指南：README 功能解析与保姆级运行教程`,
      "",
      "## 适用场景",
      "",
      `如果你正在评估或准备接入 ${keyword} 相关开源项目，可以先按本文路径快速判断：它解决什么问题、怎么跑起来、是否值得放进自己的工具链。`,
      "",
      "## 内容拆解",
      "",
      ...diagnosis.rootCauses.map((item) => `- ${item}`),
      "",
      "## 解决步骤",
      "",
      ...diagnosis.solutionSteps.map((item, index) => `${index + 1}. ${item}`),
      "",
      "## 验证方式",
      "",
      "- 按 README 的安装命令完成依赖安装。",
      "- 执行最小示例，确认输出符合预期。",
      "- 把关键配置、运行命令和失败场景补充到团队文档。",
      "",
      "## 常见坑",
      "",
      "- 只看功能列表，没有确认项目是否覆盖自己的真实场景。",
      "- 安装成功后没有跑最小示例，导致接入时才发现配置缺口。",
      "- README 读完没有沉淀成团队内部的接入检查清单。",
      "",
      "## 总结",
      "",
      `${keyword} 类项目的评估重点，是把“看起来有用”落到安装、运行、验证和团队复用。`
    ].join("\n");
  }

  return [
    `# ${keyword} 报错解决指南：${compactTitle(symptom)} 保姆级排查实战`,
    "",
    "## 适用场景",
    "",
    `如果你在处理 ${keyword} 相关任务时遇到类似报错，可以按本文路径排查。本文重点不是“玄学重装”，而是把现象、原因、修复和验证串起来。`,
    "",
    "## 报错现象",
    "",
    "```text",
    symptom,
    "```",
    "",
    "## 原因分析",
    "",
    ...diagnosis.rootCauses.map((item) => `- ${item}`),
    "",
    "## 解决步骤",
    "",
    ...diagnosis.solutionSteps.map((item, index) => `${index + 1}. ${item}`),
    "",
    "## 验证方式",
    "",
    "- 重新执行触发报错的命令或最小复现步骤。",
    "- 确认终端不再出现同类异常，并记录最终生效的配置。",
    "- 如果问题来自依赖或环境，建议把版本信息写入项目文档。",
    "",
    "## 常见坑",
    "",
    "- 只看最后一行错误，忽略了第一条有效异常。",
    "- 直接复制网上命令，没有确认自己的操作系统、包管理器和项目版本。",
    "- 修好了本机，但没有把原因沉淀到团队知识库。",
    "",
    "## 总结",
    "",
    `这类 ${keyword} 问题的关键，是先定位有效异常，再按环境、依赖、配置、复现路径逐层排查。`
  ].join("\n");
}

function renderJuejin(diagnosis) {
  const keyword = firstKeyword(diagnosis);
  const symptom = firstSymptom(diagnosis);
  if (diagnosis.sourceType === SOURCE_TYPES.README) {
    return [
      `# 读懂一个 ${keyword} 项目：从 README 到工程化接入判断`,
      "",
      "## 问题背景",
      "",
      diagnosis.coreProblem,
      "",
      "一个开源项目是否值得接入，不能只看功能列表。更可靠的方式，是把 README 拆成场景、能力、接入成本和验证路径。",
      "",
      "## 最小上手入口",
      "",
      "```text",
      symptom,
      "```",
      "",
      "## 原理拆解",
      "",
      ...diagnosis.rootCauses.map((item) => `- ${item}`),
      "",
      "## 工程化解决方案",
      "",
      ...diagnosis.solutionSteps.map((item, index) => `${index + 1}. ${item}`),
      "",
      "## 扩展思考",
      "",
      "- README 的传播价值，来自“读者能不能快速判断要不要试”。",
      "- 接入工具前，建议先补齐环境要求、最小示例和失败回滚路径。",
      "- 好的技术内容不只是介绍功能，而是降低下一位开发者的决策成本。",
      "",
      "## 结语",
      "",
      `${keyword} 的内容包装，可以从功能说明升级为接入指南。这样既更利于传播，也更接近开发者真实决策方式。`
    ].join("\n");
  }

  return [
    `# 从一次 ${keyword} 问题，看技术内容如何完成“可复现”的排查`,
    "",
    "## 问题背景",
    "",
    diagnosis.coreProblem,
    "",
    "很多技术问题真正耗时的地方，不是修复动作本身，而是我们还没有把现象翻译成可验证的假设。",
    "",
    "## 最小复现入口",
    "",
    "```text",
    symptom,
    "```",
    "",
    "## 原理拆解",
    "",
    ...diagnosis.rootCauses.map((item) => `- ${item}`),
    "",
    "## 工程化解决方案",
    "",
    ...diagnosis.solutionSteps.map((item, index) => `${index + 1}. ${item}`),
    "",
    "## 扩展思考",
    "",
    "- 把报错截图升级成结构化记录：环境、触发命令、完整日志、已尝试方案。",
    "- 把一次解决过程沉淀成模板，下一次同类问题可以直接复用。",
    "- 面向团队时，内容价值不止是“我修好了”，而是“别人也能按路径修好”。",
    "",
    "## 结语",
    "",
    `${keyword} 问题的复盘，本质是把不确定性压缩成检查清单。技术内容如果能做到这一点，就会天然更适合收藏和二次传播。`
  ].join("\n");
}

function renderXiaohongshu(diagnosis) {
  const keyword = firstKeyword(diagnosis);
  const symptom = firstSymptom(diagnosis);
  const tags = ["#程序员日常", "#技术提效", "#报错解决", `#${keyword.replace(/\s+/g, "")}`];
  if (diagnosis.sourceType === SOURCE_TYPES.README) {
    return [
      `# 发现一个 ${keyword} 提效工具，先这样判断值不值得用`,
      "",
      "## 正文短文案",
      "",
      `今天看到一个项目：${compactTitle(symptom)}。先别急着收藏吃灰，我一般会按 4 步判断它值不值得接入：`,
      "",
      ...diagnosis.solutionSteps.map((item, index) => `${index + 1}. ${item}`),
      "",
      "能跑通、能验证、能复用，才是真正省时间的工具。",
      "",
      "## 封面文案",
      "",
      `${keyword} 工具接入判断卡`,
      "",
      "## 分镜脚本",
      "",
      "1. 镜头：README 首页截图。字幕：别只收藏，先判断。",
      "2. 镜头：圈出功能列表。字幕：它到底解决什么问题？",
      "3. 镜头：运行安装命令。字幕：能不能 5 分钟跑通？",
      "4. 镜头：输出一张接入清单。字幕：好工具要能复用。",
      "",
      "## 标签",
      "",
      ["#程序员工具", "#开源项目", "#技术提效", `#${keyword.replace(/\s+/g, "")}`].join(" ")
    ].join("\n");
  }

  return [
    `# ${keyword} 报错别慌，先按这 4 步排查`,
    "",
    "## 正文短文案",
    "",
    `今天又被一段报错拦住了：${compactTitle(symptom)}。`,
    "",
    "别急着重装环境，先做这几件事：",
    "",
    ...diagnosis.solutionSteps.map((item, index) => `${index + 1}. ${item}`),
    "",
    "真正提效的不是背命令，而是把每次踩坑都变成下次能复用的排查卡片。",
    "",
    "## 封面文案",
    "",
    `${keyword} 报错急救卡`,
    "",
    "## 分镜脚本",
    "",
    "1. 镜头：终端报错特写。字幕：又卡住了，但这次不乱试。",
    "2. 镜头：圈出第一条有效异常。字幕：先找真正的起点。",
    "3. 镜头：列出环境、依赖、配置三栏。字幕：把问题拆小。",
    "4. 镜头：修复后重新运行成功。字幕：把答案写进知识库。",
    "",
    "## 标签",
    "",
    tags.join(" ")
  ].join("\n");
}

function firstKeyword(diagnosis) {
  return diagnosis.techKeywords[0] ?? "技术问题";
}

function firstSymptom(diagnosis) {
  return diagnosis.symptoms[0] ?? diagnosis.coreProblem;
}

function compactTitle(text) {
  return text.replace(/\s+/g, " ").slice(0, 48);
}
