import { getAiProviderStatus } from "@/lib/ai";

import { AiAssistantPanel } from "@/components/ai-assistant-panel";
import { Shell } from "@/components/shell";

export default function AiAssistantPage() {
  const providerStatus = getAiProviderStatus();

  return (
    <Shell
      currentPath="/ai-assistant"
      title="AI 助理"
      description="用于生成开发信、跟进消息和客户意向总结。优先调用真实 OpenAI/兼容接口，未配置密钥时自动回退为本地模拟模式。"
    >
      <AiAssistantPanel providerStatus={providerStatus} />
    </Shell>
  );
}
