export function buildDiagnosisPrompt(inputText) {
  return [
    "你是资深技术内容运营和开发者关系专家。",
    "请把输入材料诊断为结构化信息，输出 JSON：",
    "{ sourceType, coreProblem, likelyAudience, techKeywords, symptoms, rootCauses, solutionSteps, reusableAngles, riskNotes }",
    "要求：不要编造材料中没有的事实；无法确定时写“待验证”。",
    "",
    "输入材料：",
    inputText
  ].join("\n");
}

export function buildPlatformPrompt(platform, diagnosis) {
  const common = [
    "你要把同一份技术素材改写成平台原住民爱看的中文内容。",
    "保留技术准确性，不编造版本号、性能数据、外部案例。",
    "输出 Markdown。"
  ];

  const platformRules = {
    csdn: [
      "平台：CSDN。",
      "目标：强 SEO、可搜索、问题解决导向。",
      "结构：SEO 标题、适用场景、报错现象、原因分析、解决步骤、验证方式、常见坑、总结。",
      "标题必须包含技术关键词、报错关键词、解决方案、保姆级/实战等搜索意图词。"
    ],
    juejin: [
      "平台：稀土掘金。",
      "目标：结构化深度解析，开发者愿意收藏。",
      "结构：吸引但克制的标题、问题背景、最小复现、原理拆解、工程化解决方案、扩展思考、结语。",
      "语气：专业、清晰、少营销，多解释。"
    ],
    xiaohongshu: [
      "平台：小红书。",
      "目标：打工人提效、踩坑共鸣、短平快传播。",
      "结构：短标题、正文短文案、封面文案、分镜脚本、标签。",
      "语气：真实、有情绪价值，但不要夸张承诺。"
    ]
  };

  return [
    ...common,
    ...platformRules[platform],
    "",
    "结构化诊断：",
    JSON.stringify(diagnosis, null, 2)
  ].join("\n");
}
