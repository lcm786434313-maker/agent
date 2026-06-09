import { analyzeInput } from "./analyzer.js";
import { buildDiagnosisPrompt, buildPlatformPrompt } from "./prompts.js";
import { OfflineProvider } from "./providers.js";
import { PLATFORMS, renderOfflinePlatformCopy } from "./platforms.js";
import { runQualityChecks } from "./quality.js";
import { SOURCE_TYPES } from "./models.js";

export async function runContentWorkflow(inputText, options = {}) {
  const provider = options.provider ?? new OfflineProvider(renderOfflinePlatformCopy);
  const trace = [];

  trace.push(step("diagnose", "分析输入类型、症状、关键词、受众和传播角度"));
  const diagnosis = await provider.diagnose(analyzeInput, inputText, buildDiagnosisPrompt);

  trace.push(step("strategy", "为 CSDN、掘金、小红书选择平台原住民表达策略"));
  const strategy = buildStrategy(diagnosis);

  const outputs = {};
  for (const platform of PLATFORMS) {
    trace.push(step(`generate:${platform}`, `生成 ${strategy[platform].positioning}`));
    outputs[platform] = {
      platform,
      positioning: strategy[platform].positioning,
      content: await provider.generatePlatform(platform, diagnosis, buildPlatformPrompt)
    };
  }

  trace.push(step("quality", "执行结构完整性和平台特征质检"));
  const qualityChecks = runQualityChecks(outputs);

  return {
    meta: {
      provider: provider.name,
      generatedAt: new Date().toISOString()
    },
    trace,
    diagnosis,
    strategy,
    outputs,
    qualityChecks
  };
}

function buildStrategy(diagnosis) {
  const keyword = diagnosis.techKeywords[0] ?? "技术问题";
  if (diagnosis.sourceType === SOURCE_TYPES.README) {
    return {
      csdn: {
        positioning: "强 SEO 的开源项目上手指南",
        hook: `${keyword} 项目怎么安装和使用`,
        readerJob: "快速判断项目价值、跑通示例、沉淀接入清单"
      },
      juejin: {
        positioning: "结构化工程化接入解析",
        hook: `从 ${keyword} README 拆解项目价值和接入路径`,
        readerJob: "理解适用场景、评估接入成本、收藏方法论"
      },
      xiaohongshu: {
        positioning: "打工人提效工具短文案和分镜脚本",
        hook: `${keyword} 工具接入判断卡`,
        readerJob: "快速判断是否值得用、获得收藏价值和提效感"
      }
    };
  }

  return {
    csdn: {
      positioning: "强 SEO 的保姆级报错解决指南",
      hook: `${keyword} 报错怎么解决`,
      readerJob: "快速搜到答案、复制检查路径、验证修复"
    },
    juejin: {
      positioning: "结构化深度技术解析",
      hook: `从 ${keyword} 问题拆解可复用排查方法`,
      readerJob: "理解原理、收藏方法论、迁移到类似问题"
    },
    xiaohongshu: {
      positioning: "打工人提效短文案和分镜脚本",
      hook: `${keyword} 报错急救卡`,
      readerJob: "获得共鸣、迅速抓重点、愿意收藏转发"
    }
  };
}

function step(name, description) {
  return {
    name,
    description,
    at: new Date().toISOString()
  };
}
