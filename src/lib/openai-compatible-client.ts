import OpenAI from "openai";

type ChatMessage = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type EnvLike = Record<string, string | undefined>;

let openAICompatibleClient: OpenAI | null = null;

export function isOpenAICompatibleParseConfigured(env: EnvLike = process.env) {
  return Boolean(env.OPENAI_API_KEY?.trim());
}

export function getOpenAICompatibleBaseURL(env: EnvLike = process.env) {
  return env.OPENAI_BASE_URL?.trim() || undefined;
}

export function getOpenAICompatibleParseModel(env: EnvLike = process.env) {
  return env.OPENAI_PARSE_MODEL?.trim() || "gpt-5.4";
}

export function getOpenAICompatibleClient() {
  if (openAICompatibleClient) {
    return openAICompatibleClient;
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("缺少 OPENAI_API_KEY。请在本地 .env.local 或部署平台环境变量中配置。");
  }

  openAICompatibleClient = new OpenAI({
    apiKey,
    baseURL: getOpenAICompatibleBaseURL(),
  });

  return openAICompatibleClient;
}

export async function completeResumeJsonWithOpenAICompatible(messages: ChatMessage[]) {
  const completion = await getOpenAICompatibleClient().chat.completions.create({
    model: getOpenAICompatibleParseModel(),
    messages,
    response_format: { type: "json_object" },
    temperature: 0.1,
  });

  const content = completion.choices[0]?.message.content;

  if (!content) {
    throw new Error("GPT 解析模型未返回可解析内容。");
  }

  return content;
}
