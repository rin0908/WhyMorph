# WhyMorph

**「なぜ？」を、操作できる学びへ。**

WhyMorph is a Japanese-language science lab. Learners change one condition at a time and see what happens inside a volcano or a storm cloud. Both experiments run in the browser without an account or API key. An optional server route turns a learner’s question into a new simulation with sources and explicit assumptions.

[Try the public demo](https://whymorph.fumie1020.chatgpt.site/) · [How to contribute](CONTRIBUTING.md) · [計算式と仮定](docs/models.ja.md) · [MIT license](LICENSE)

![Three sliders change the simulated pressure inside a volcano. The initial reading is 80.9.](docs/volcano.jpg)

## Try it in 30 seconds

**Can heavy rain fall without lightning?** In 「雨と雷」, set water vapor and updraft to 100. Change only instability from 60 to 80 to 95. Watch the charge indicators and discharge threshold. Use the three buttons above the sky to try all three settings.

| Experiment | Inputs in screen order | What to look for |
| --- | --- | --- |
| Volcano | 76 / 82 / 72 → 30 / 40 / 35 | Pressure drops from 80.9 to 36.5. The mission succeeds. |
| Weather | 100 / 60 / 100 | Heavy rain without lightning |
| Weather | 100 / 80 / 100 | A thundercloud with separated charges |
| Weather | 100 / 95 / 100 | A discharge in the model |

These are illustrative classroom models. Never use them for forecasts, evacuation decisions or other safety judgments.

## Run locally

Use Node.js 22.13 or later and npm. The local labs need no credentials.

```sh
git clone https://github.com/rin0908/WhyMorph.git
cd WhyMorph
npm ci
npm run dev
```

Open the local URL printed by the terminal. For a production build preview, run `npm run build` followed by `npm start`. To share a single file in a classroom, run `npm run demo` after installation and open `out/WhyMorph.html`. It embeds the two labs and their assets. It works offline and makes no API calls. External reference links need an internet connection.

## 日本語で試す

WhyMorph は、火山や雷のしくみを自分の手で確かめる教材です。OpenAI Build Week Tokyo で制作を始めました。授業で配布するときは、上の手順で `npm ci` を実行し、`npm run demo` で作った **`out/WhyMorph.html`** をブラウザで開いてください。配布先でのインストールやログインは不要です。

「雨と雷」の空の図にある **60 → 80 → 95** の順にボタンを押してみましょう。水蒸気と上昇気流を100に固定し、大気の不安定さだけを変えます。強い雨が降っても、雲の中で電荷が十分に分かれないと、この教材では雷が起きません。「初期値」で晴れに戻ります。

<details>
<summary>雷が発生したときの画面を見る</summary>

![水蒸気と上昇気流を100、不安定さを95にしたときの電荷と稲妻の表示](docs/storm.jpg)

</details>

火山ではマグマ供給量・火山ガス濃度・火道閉塞率を調整してください。3つとも100にすると噴火し、「初期値」で実験をやり直せます。数値や警戒レベルは教材独自のものです。実際の噴火・気象予測や安全判断には使えません。[計算式、しきい値、簡略化した点](docs/models.ja.md)を公開しています。

## Optional AI generation

To enable new experiments on the server, copy [`.env.example`](.env.example) to `.env.local`, set the key there, and restart the dev server. Keep the file private. Web search, text and images can incur API charges. Do not include personal data in prompts.

| Server setting | Default | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | Unset | Enables the generation form. Without it the two built-in labs still work. |
| `OPENAI_SCENARIO_MODEL` | [`gpt-6.3-astra`](https://developers.openai.com/api/docs/models/gpt-6.3-astra) | Responses API with web search, strict structured output and low reasoning effort |
| `OPENAI_IMAGE_MODEL` | [`gpt-image-2.6-flare`](https://developers.openai.com/api/docs/models/gpt-image-2.6-flare) | Set to `off` to skip image requests and use the causal diagram. |

新しい実験を作るには、サーバー側の `.env.local` に設定し、再起動します。設定が空なら既定モデルを使います。従来のシナリオ生成を比較するには `OPENAI_SCENARIO_MODEL=gpt-5.6`、画像費用を抑えるには `OPENAI_IMAGE_MODEL=off` を指定します。利用できるモデルと料金はAPIプロジェクトに依存します。オフライン版にキーを入れる必要はありません。

### 生成から表示まで

1. [サーバー](app/api/scenario/route.ts) はテーマ、対象、学習目標を検証します。モデル名は[サーバー設定](app/lib/generation-config.ts)で管理します。
2. GPT が Web 検索を使い、回答・仮定・変数・計算式・ミッションをデータとして返します。出典は検索結果の HTTPS リンクに限定し、最大5件を表示します。出典がない場合は信頼度を「低」にします。
3. [Zod スキーマ](app/lib/scenario-schema.ts)で構造、範囲、参照関係を検査し、初期値と入力範囲の端の8通りで試算します。未完了の応答や不正なシナリオは採用しません。
4. 検証に通り、時間に余裕がある場合だけ、通常時と結果を並べた画像を1枚生成します。画像がオフの場合や生成に失敗した場合は因果マップを表示します。
5. [ブラウザの計算処理](app/lib/simulation.ts)が許可した演算だけを評価します。生成したコードは実行しません。スライダーを動かしても追加の API 呼び出しは発生しません。

### Limits for maintainers

- Generated scenarios support three inputs and one derived index. Weather has its own [seven-index model](app/data/rain-lightning.ts). The [volcano](app/data/volcano.ts) and weather labs work independently of the generation service.
- Neither a search result nor a model’s confidence score validates the teaching assumptions. Review generated examples before classroom use.
- The endpoint limits requests to three per five minutes per client identifier in one process. It has no user accounts or shared quota store. Set an appropriate spending policy and enforce quotas at the hosting layer before enabling public generation.
- There is no saved learning history. Keyboard controls, visible labels and reduced-motion styles support classroom use.

## Development

The project uses React, TypeScript and the Next.js App Router conventions on Vinext and Vite, with a Cloudflare Worker entry point. Tests run the actual OpenAI SDK against a mock HTTP transport. They require no secrets and do not measure live model quality or latency.

```sh
npm run typecheck
npm test
npm run lint
npm run build
npm run demo
```

See [CI](.github/workflows/ci.yml), [contribution examples](CONTRIBUTING.md), [development log](BUILD_LOG.md) and [plans](PLANS.md). Improvements to explanations, reproducible experiments, keyboard navigation and scientific assumptions are welcome in Japanese or English.

## License

Code is released under the [MIT license](LICENSE). The development-only [aircraft photograph](https://commons.wikimedia.org/wiki/File:Singapore_Airlines_Boeing_737_9V-MBA_Singapore_2025_(02).jpg) by Bahnfrend is covered separately by [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [asset credits](docs/credits.ja.md).
