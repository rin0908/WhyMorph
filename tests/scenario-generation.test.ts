import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";

import { POST } from "../app/api/scenario/route";
import { VOLCANO_SCENARIO } from "../app/data/volcano";
import type { ScenarioDefinition } from "../app/lib/scenario-schema";

const source = "https://example.org/volcano";
const webp = "UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA";
const scenario = { ...VOLCANO_SCENARIO, id: "test_volcano" };
let requestId = 0;

interface Options {
  scenarioModel?: string;
  imageModel?: string;
  imageFailure?: boolean;
  incomplete?: boolean;
  modelUnavailable?: boolean;
  withoutSearch?: boolean;
  elapsedMs?: number;
  scenario?: unknown;
}

// SDKとルートをそのまま通し、外部へのHTTP通信だけを置き換える。
async function generate(t: TestContext, options: Options = {}) {
  const env = {
    OPENAI_API_KEY: "offline-test-only",
    OPENAI_BASE_URL: "https://openai.invalid/v1",
    OPENAI_SCENARIO_MODEL: options.scenarioModel,
    OPENAI_IMAGE_MODEL: options.imageModel,
  };
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key];
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }

  let now = Date.now();
  if (options.elapsedMs) t.mock.method(Date, "now", () => now);
  const calls = new Map<string, Record<string, unknown>>();
  const transport = t.mock.method(globalThis, "fetch", async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => {
    const request = new Request(input, init);
    const path = new URL(request.url).pathname;
    calls.set(path, await request.json() as Record<string, unknown>);
    if (path === "/v1/images/generations") {
      return options.imageFailure
        ? Response.json({ error: { message: "Image unavailable" } }, { status: 503 })
        : Response.json({ data: [{ b64_json: webp }] });
    }
    if (path !== "/v1/responses") throw new Error("Unexpected API path");
    if (options.modelUnavailable) {
      return Response.json(
        { error: { code: "model_not_found", message: "Private upstream details" } },
        { status: 404 },
      );
    }
    now += options.elapsedMs ?? 0;
    const search = {
      type: "web_search_call",
      status: "completed",
      action: { type: "search", sources: [{ type: "url", url: source }] },
    };
    return Response.json({
      object: "response",
      status: options.incomplete ? "incomplete" : "completed",
      incomplete_details: options.incomplete ? { reason: "max_output_tokens" } : null,
      output: [
        ...(options.withoutSearch ? [] : [search]),
        {
          type: "message",
          role: "assistant",
          status: "completed",
          content: [{
            type: "output_text",
            text: JSON.stringify(options.scenario ?? scenario),
            annotations: [],
          }],
        },
      ],
    });
  });

  const response = await POST(new Request("http://localhost/api/scenario", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": `192.0.2.${++requestId}`,
    },
    body: JSON.stringify({
      theme: "火山の噴火",
      audience: "中学生",
      learningGoal: "ガスと圧力の関係を知る",
    }),
  }));
  assert.equal(transport.mock.callCount(), calls.size, "重複リクエストを送らない");
  const text = calls.get("/v1/responses");
  assert.ok(text);
  return { response, text, image: calls.get("/v1/images/generations") };
}

async function assertScenarioWithoutImage(response: Response) {
  assert.equal(response.status, 200);
  const body = await response.json() as { visual: unknown; scenario: unknown };
  assert.equal(body.visual, null);
  assert.deepEqual(body.scenario, scenario);
}

test("既定モデルで構造化シナリオ、Web検索の出典、WebP画像を返す", async (t) => {
  const { response, text, image } = await generate(t);
  assert.equal(response.status, 200);
  assert.equal(text.model, "gpt-6.3-astra");
  assert.equal(text.store, false);
  assert.deepEqual(text.reasoning, { effort: "low" });
  assert.deepEqual(text.tools, [{ type: "web_search", search_context_size: "low" }]);
  assert.equal(text.tool_choice, "required");
  assert.deepEqual(text.include, ["web_search_call.action.sources"]);
  const { format } = text.text as { format: { type: string; strict: boolean } };
  assert.equal(format.type, "json_schema");
  assert.equal(format.strict, true);
  assert.ok(typeof text.max_output_tokens === "number" && text.max_output_tokens > 0);
  assert.equal(image?.model, "gpt-image-2.6-flare");
  assert.equal(image?.output_format, "webp");
  assert.equal(image?.size, "1536x512");
  const body = await response.json() as {
    scenario: unknown;
    evidence: unknown;
    visual: { dataUrl: string };
  };
  assert.deepEqual(body.scenario, scenario);
  assert.deepEqual(body.evidence, {
    searched: true,
    sources: [{ title: "example.org", url: source }],
  });
  assert.equal(body.visual.dataUrl, `data:image/webp;base64,${webp}`);
});

test("サーバーで指定したモデル名の前後の空白を除く", async (t) => {
  const { response, text, image } = await generate(t, {
    scenarioModel: "  gpt-5.6  ",
    imageModel: "  gpt-image-2.6-sunburst  ",
  });
  assert.equal(response.status, 200);
  assert.equal(text.model, "gpt-5.6");
  assert.equal(image?.model, "gpt-image-2.6-sunburst");
});

test("空のモデル設定には既定値を使う", async (t) => {
  const { response, text, image } = await generate(t, {
    scenarioModel: "   ",
    imageModel: "",
  });
  assert.equal(response.status, 200);
  assert.equal(text.model, "gpt-6.3-astra");
  assert.equal(image?.model, "gpt-image-2.6-flare");
});

test("画像オフ時は画像APIを呼ばずシナリオを返す", async (t) => {
  const { response, image } = await generate(t, { imageModel: "off" });
  assert.equal(image, undefined);
  await assertScenarioWithoutImage(response);
});

test("画像生成が失敗しても検証済みのシナリオを保持する", async (t) => {
  const { response, image } = await generate(t, { imageFailure: true });
  assert.ok(image);
  await assertScenarioWithoutImage(response);
});

test("出力上限で中断した応答はJSONが有効でも拒否し、画像APIを呼ばない", async (t) => {
  const { response, image } = await generate(t, { incomplete: true });
  assert.equal(response.status, 502);
  assert.equal(image, undefined);
  const body = await response.json() as { error: { code: string } };
  assert.equal(body.error.code, "INCOMPLETE_MODEL_OUTPUT");
});

test("ミッション参照が不正なシナリオは拒否し、画像APIを呼ばない", async (t) => {
  const { response, image } = await generate(t, {
    scenario: {
      ...scenario,
      reset: { ...scenario.reset, missionId: "missing" },
    },
  });
  assert.equal(response.status, 502);
  assert.equal(image, undefined);
  const body = await response.json() as { error: { code: string } };
  assert.equal(body.error.code, "INVALID_MODEL_OUTPUT");
});

test("モデルが見つからない場合は詳細を公開せず503を返す", async (t) => {
  const { response, image } = await generate(t, { modelUnavailable: true });
  assert.equal(response.status, 503);
  assert.equal(image, undefined);
  const body = await response.json() as { error: { code: string } };
  assert.equal(body.error.code, "MODEL_UNAVAILABLE");
  assert.doesNotMatch(JSON.stringify(body), /Private upstream details/);
});

test("シナリオ生成で制限時間に達したら画像APIを呼ばない", async (t) => {
  const { response, image } = await generate(t, { elapsedMs: 120_000 });
  assert.equal(image, undefined);
  await assertScenarioWithoutImage(response);
});

test("検索の実行記録がなければ未検索と明示し、モデルの信頼度を下げる", async (t) => {
  const { response } = await generate(t, {
    withoutSearch: true,
    scenario: {
      ...scenario,
      learning: {
        ...scenario.learning,
        confidence: { level: "high", rationale: "テスト用の自己評価" },
      },
    },
  });
  assert.equal(response.status, 200);
  const body = await response.json() as {
    evidence: unknown;
    scenario: ScenarioDefinition;
  };
  assert.deepEqual(body.evidence, { searched: false, sources: [] });
  assert.equal(body.scenario.learning.confidence.level, "low");
});
