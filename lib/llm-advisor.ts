import type { BookingTask } from "./booking";
import type { PlannedDay } from "./planner";
import type { WeatherForecast } from "./travel-data";

export type LLMAdvice = {
  source: "rules" | "deepseek";
  summary: string;
  suggestions: string[];
};

type AdviceInput = {
  plan: PlannedDay[];
  forecast: WeatherForecast;
  bookingTasks: BookingTask[];
};

type DeepSeekResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

type DeepSeekConfig = {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  fetcher?: typeof fetch;
};

export function createFallbackAdvice(input: AdviceInput): LLMAdvice {
  const rainyDays = input.forecast.daily.filter((day) => day.outdoorScore < 50);
  const waitingTasks = input.bookingTasks.filter((task) => task.status === "waiting_user");
  const suggestions = [
    rainyDays.length > 0 ? `${rainyDays[0].date} 有雨，优先安排室内景点。` : "天气适合户外行程，保留早晚低温时段给步行点位。",
    waitingTasks.length > 0 ? `${waitingTasks[0].attractionName} 预约需要用户手动处理。` : "预约任务已准备好，可在提醒时间打开官方入口。",
    `当前已生成 ${input.plan.length} 天行程，大模型不可用时仍可使用规则规划。`
  ];

  return {
    source: "rules",
    summary: "已用规则引擎生成建议，DeepSeek 接入失败时也会回退到这套结果。",
    suggestions
  };
}

export async function createDeepSeekAdvice(input: AdviceInput, config: DeepSeekConfig): Promise<LLMAdvice | null> {
  const fetcher = config.fetcher ?? fetch;
  const baseUrl = (config.baseUrl ?? "https://api.deepseek.com").replace(/\/$/, "");
  const model = config.model ?? "deepseek-v4-pro";
  const response = await fetcher(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${config.apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "你是旅行规划助手。只返回 JSON：{\"summary\":\"一句话总结\",\"suggestions\":[\"建议1\",\"建议2\",\"建议3\"]}。"
        },
        {
          role: "user",
          content: JSON.stringify({
            plan: input.plan,
            weather: input.forecast,
            bookingTasks: input.bookingTasks.map((task) => ({
              attractionName: task.attractionName,
              status: task.status,
              pauseReason: task.pauseReason
            }))
          })
        }
      ]
    })
  });

  if (!response.ok) {
    return null;
  }

  return parseDeepSeekAdvice(await response.json() as DeepSeekResponse);
}

export function parseDeepSeekAdvice(payload: DeepSeekResponse): LLMAdvice | null {
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    return null;
  }

  try {
    const parsed = JSON.parse(content) as Partial<LLMAdvice>;
    if (typeof parsed.summary !== "string" || !Array.isArray(parsed.suggestions)) {
      return null;
    }

    return {
      source: "deepseek",
      summary: parsed.summary,
      suggestions: parsed.suggestions.filter((item): item is string => typeof item === "string").slice(0, 5)
    };
  } catch {
    return null;
  }
}
