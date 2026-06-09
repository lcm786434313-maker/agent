import { PLATFORMS } from "./platforms.js";

export function runQualityChecks(outputs) {
  const checks = [];
  for (const platform of PLATFORMS) {
    const content = outputs[platform]?.content ?? "";
    checks.push(checkNotEmpty(platform, content));
    checks.push(checkMarkdownTitle(platform, content));
    checks.push(checkPlatformSpecific(platform, content));
  }
  return checks;
}

function checkNotEmpty(platform, content) {
  return {
    platform,
    ok: content.trim().length > 120,
    message: content.trim().length > 120 ? "内容长度达标" : "内容过短，需要补充结构和细节"
  };
}

function checkMarkdownTitle(platform, content) {
  return {
    platform,
    ok: /^#\s+.+/m.test(content),
    message: /^#\s+.+/m.test(content) ? "包含 Markdown 一级标题" : "缺少 Markdown 一级标题"
  };
}

function checkPlatformSpecific(platform, content) {
  const rules = {
    csdn: [/解决步骤/, /原因分析|内容拆解/, /验证方式/],
    juejin: [/原理拆解/, /工程化解决方案/, /扩展思考/],
    xiaohongshu: [/正文短文案/, /分镜脚本/, /标签/]
  };
  const ok = rules[platform].every((pattern) => pattern.test(content));
  return {
    platform,
    ok,
    message: ok ? "平台结构特征达标" : "平台结构特征不足，需要重新生成或人工补齐"
  };
}
