export const PLATFORM_NAMES = {
  csdn: "CSDN",
  juejin: "稀土掘金",
  xiaohongshu: "小红书"
};

export const SOURCE_TYPES = {
  DEBUG_LOG: "debug_log",
  README: "readme",
  MIXED: "mixed",
  UNKNOWN: "unknown"
};

export class AgentError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "AgentError";
    this.details = details;
  }
}
