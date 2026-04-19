type AiDraftInput = {
  customerName?: string;
  companyName?: string;
  country?: string;
  productName?: string;
  productModel?: string;
  highlights?: string[];
  intent?: string;
  brief?: string;
};

export type AiDraftResult = {
  subject: string;
  message: string;
  summary: string;
};

export type AiProviderStatus = {
  mode: "real" | "mock";
  label: string;
  model: string;
  baseUrl: string;
  reason?: string;
};

export interface AiProvider {
  generateDevelopmentLetter(input: AiDraftInput): Promise<AiDraftResult>;
  generateFollowupMessage(input: AiDraftInput): Promise<AiDraftResult>;
  generateIntentSummary(input: AiDraftInput): Promise<AiDraftResult>;
  generateSocialCopies(input: AiDraftInput): Promise<{
    facebook: string;
    instagram: string;
    x: string;
  }>;
}

type ChatMessage = {
  role: "system" | "user";
  content: string;
};

const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_MODEL = "gpt-4o-mini";

function getAiConfig() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;

  return { apiKey, baseUrl, model };
}

function formatInputContext(input: AiDraftInput) {
  const product = [input.productName, input.productModel].filter(Boolean).join(" ");

  return [
    `客户姓名：${input.customerName || "未提供"}`,
    `公司名称：${input.companyName || "未提供"}`,
    `国家/地区：${input.country || "未提供"}`,
    `产品：${product || "未提供"}`,
    `产品卖点：${input.highlights?.join("、") || "未提供"}`,
    `客户意向：${input.intent || "未提供"}`,
    `补充简报：${input.brief || "未提供"}`,
  ].join("\n");
}

function extractJsonBlock(content: string) {
  const fencedMatch = content.match(/```json\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return content.slice(start, end + 1);
  }

  throw new Error("AI 返回内容中未找到 JSON 结果");
}

function parseJsonResult<T>(content: string): T {
  const jsonText = extractJsonBlock(content);
  return JSON.parse(jsonText) as T;
}

class MockAiProvider implements AiProvider {
  async generateDevelopmentLetter(input: AiDraftInput): Promise<AiDraftResult> {
    const product = [input.productName, input.productModel].filter(Boolean).join(" ");
    const highlights = input.highlights?.join("、") || "品质稳定、支持 OEM、具备成熟出口经验";

    return {
      subject: `${product || "合作方案"}合作开发建议`,
      message: `尊敬的${input.customerName || "客户"}，您好：\n\n我们是${input.companyName || "中国供应团队"}。结合您在${input.country || "目标市场"}的业务方向，我们认为${product || "相关产品线"}可以较好支持贵司当前采购计划。我们的优势包括：${highlights}。\n\n如您方便提供目标数量、规格要求和目标价位，我们可尽快安排样品、报价及包装方案建议。期待与您进一步沟通。\n\n此致\n敬礼`,
      summary: `${input.customerName || "该客户"}适合发送开发信，重点突出${product || "主营产品"}及${highlights}。`,
    };
  }

  async generateFollowupMessage(input: AiDraftInput): Promise<AiDraftResult> {
    const product = [input.productName, input.productModel].filter(Boolean).join(" ");

    return {
      subject: `${product || "当前方案"}跟进确认`,
      message: `您好，想跟进确认一下此前关于${product || "当前方案"}的沟通进展。若您对价格、包装、交期或起订量有新的要求，我们可以第一时间调整并更新建议。期待您的反馈，我们会尽快配合下一步。`,
      summary: `适用于${input.customerName || "当前客户"}的简短跟进话术，重点推进${product || "方案"}反馈与下一步沟通。`,
    };
  }

  async generateIntentSummary(input: AiDraftInput): Promise<AiDraftResult> {
    const intent = input.intent || "中等采购意向";
    const highlights = input.highlights?.join("、") || "价格、交期、打样安排";

    return {
      subject: "客户意向总结",
      message: `${input.customerName || "该客户"}${input.companyName ? `（${input.companyName}）` : ""}当前表现为${intent}。现阶段重点关注${highlights}。建议下一步发送正式报价，确认目标数量，并在 3 天内安排下一轮跟进。`,
      summary: `${input.customerName || "客户"}：${intent}；建议围绕${highlights}继续推进。`,
    };
  }

  async generateSocialCopies(input: AiDraftInput) {
    const product = input.productName || "主推产品";
    const brief = input.brief || "突出品质稳定、交付可靠与 OEM 定制能力";

    return {
      facebook: `【${product}】${brief}。适合跨境采购、批量合作与长期分销，欢迎咨询样品、报价与交期。`,
      instagram: `${product}上新｜${brief}。支持 OEM / ODM，适配海外买家合作需求。#外贸 #工厂直供 #OEM`,
      x: `${product}：${brief}。欢迎联系获取参数、MOQ 与报价。`,
    };
  }
}

class OpenAICompatibleProvider implements AiProvider {
  constructor(
    private readonly config: { apiKey: string; baseUrl: string; model: string },
    private readonly fallback = new MockAiProvider(),
  ) {}

  private async completeJson<T>(messages: ChatMessage[], fallbackTask: () => Promise<T>) {
    try {
      const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          temperature: 0.5,
          response_format: { type: "json_object" },
          messages,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI 请求失败：${response.status} ${response.statusText}`);
      }

      const data = (await response.json()) as {
        choices?: Array<{
          message?: {
            content?: string | Array<{ type?: string; text?: string }>;
          };
        }>;
      };

      const rawContent = data.choices?.[0]?.message?.content;
      const content = Array.isArray(rawContent)
        ? rawContent
            .map((item) => (typeof item.text === "string" ? item.text : ""))
            .join("\n")
        : rawContent;

      if (!content || typeof content !== "string") {
        throw new Error("AI 未返回有效内容");
      }

      return parseJsonResult<T>(content);
    } catch {
      return fallbackTask();
    }
  }

  async generateDevelopmentLetter(input: AiDraftInput): Promise<AiDraftResult> {
    return this.completeJson<AiDraftResult>(
      [
        {
          role: "system",
          content:
            "你是一名中国外贸业务主管，请输出中文商务开发信草稿。必须严格返回 JSON：{\"subject\":string,\"message\":string,\"summary\":string}，不要输出额外说明。",
        },
        {
          role: "user",
          content: `请根据以下信息生成开发信：\n${formatInputContext(input)}`,
        },
      ],
      () => this.fallback.generateDevelopmentLetter(input),
    );
  }

  async generateFollowupMessage(input: AiDraftInput): Promise<AiDraftResult> {
    return this.completeJson<AiDraftResult>(
      [
        {
          role: "system",
          content:
            "你是一名中国外贸业务主管，请输出中文商务跟进话术。必须严格返回 JSON：{\"subject\":string,\"message\":string,\"summary\":string}，不要输出额外说明。",
        },
        {
          role: "user",
          content: `请根据以下信息生成跟进消息：\n${formatInputContext(input)}`,
        },
      ],
      () => this.fallback.generateFollowupMessage(input),
    );
  }

  async generateIntentSummary(input: AiDraftInput): Promise<AiDraftResult> {
    return this.completeJson<AiDraftResult>(
      [
        {
          role: "system",
          content:
            "你是一名中国外贸销售主管，请输出客户意向分析。必须严格返回 JSON：{\"subject\":string,\"message\":string,\"summary\":string}，不要输出额外说明。",
        },
        {
          role: "user",
          content: `请根据以下信息生成客户意向总结：\n${formatInputContext(input)}`,
        },
      ],
      () => this.fallback.generateIntentSummary(input),
    );
  }

  async generateSocialCopies(input: AiDraftInput) {
    return this.completeJson<{ facebook: string; instagram: string; x: string }>(
      [
        {
          role: "system",
          content:
            "你是一名外贸营销内容负责人，请为 Facebook、Instagram、X 生成中文营销文案。必须严格返回 JSON：{\"facebook\":string,\"instagram\":string,\"x\":string}，不要输出额外说明。",
        },
        {
          role: "user",
          content: `请根据以下信息生成三平台文案：\n${formatInputContext(input)}`,
        },
      ],
      () => this.fallback.generateSocialCopies(input),
    );
  }
}

export function getAiProviderStatus(): AiProviderStatus {
  const { apiKey, baseUrl, model } = getAiConfig();

  if (!apiKey) {
    return {
      mode: "mock",
      label: "模拟 Provider",
      model,
      baseUrl,
      reason: "未检测到 OPENAI_API_KEY，已自动回退到本地模拟能力。",
    };
  }

  return {
    mode: "real",
    label: "真实 OpenAI / 兼容 Provider",
    model,
    baseUrl,
  };
}

export function getAiProvider(): AiProvider {
  const { apiKey, baseUrl, model } = getAiConfig();

  if (!apiKey) {
    return new MockAiProvider();
  }

  return new OpenAICompatibleProvider({ apiKey, baseUrl, model });
}
