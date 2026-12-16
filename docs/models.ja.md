# WhyMorph の計算モデル

[README に戻る](../README.md)

## 火山モデル

火山デモの圧力指数は、宣言的な式としてデータに保存されています。

```text
pressure = clamp(
  0.42 × magma
  + 0.36 × gas
  + 0.27 × blockage,
  0,
  100
)
```

### ミッションの成功条件

```text
pressure <= 42
AND gas <= 55
AND blockage <= 50
```

### 噴火・失敗条件

```text
pressure >= 92
OR (
  pressure >= 85
  AND gas >= 82
  AND blockage >= 78
)
```

成功条件と失敗条件が同時に成立した場合は失敗を優先します。

警戒レベル1〜4は通常状態の段階、レベル5は噴火条件そのものから算出します。そのため、噴火判定と警戒表示が食い違いません。この指数・係数・閾値は因果関係を学ぶための教育用設定であり、気象庁の噴火警戒レベルや公的な噴火予測式ではありません。

## 雨・雷モデル

利用者が直接操作する値は `waterVapor`（空気中の水蒸気量）、`instability`（大気の不安定さ）、`updraft`（上昇気流の強さ）の3つだけです。すべて0〜100へ制限し、雲の発達度を直接操作させません。非有限値は拒否し、状態判定に乱数を使いません。

正規化した3入力を `w`、`i`、`u`、指定値から100まで0→1へ増える関数を `ramp` とすると、派生値は次の固定式で計算し、最後に0〜100へ変換します。

```text
condensation = w × (0.65u + 0.35i)
cloud = condensation × (0.45 + 0.30i + 0.25u)
particle = cloud × (0.50w + 0.30u + 0.20i)
precipitation = particle × (0.55cloud + 0.25w + 0.20u)

ice = cloud × ramp(instability, 30) × ramp(updraft, 35)
charge = ice × ramp(updraft, 45) × (0.55i + 0.45cloud)
lightningPotential = charge × (0.55ice + 0.25u + 0.20i)
```

水蒸気と上昇・不安定さを掛け合わせるため、水蒸気だけ、または上昇気流だけを最大にしても雨・雷にはなりません。雨と雷は別ゲートです。雨が強くても、氷相・電荷分離・大気の不安定さが不足すれば雷雲にも放電にもなりません。

名前付き閾値は `app/data/rain-lightning.ts` に集約しています。値は自然界の予報基準ではなく、教育用相対指標の状態分けです。

| 状態または開始条件 | 名前付き閾値と判定 |
|---|---|
| 氷相開始 | `ICE_PHASE_INSTABILITY_ONSET = 30`、`ICE_PHASE_UPDRAFT_ONSET = 35` |
| 電荷分離開始 | `CHARGE_SEPARATION_UPDRAFT_ONSET = 45` |
| 雲ができ始める | `CLOUD_FORMING_CONDENSATION_MIN = 8` かつ `CLOUD_FORMING_DEVELOPMENT_MIN = 6` |
| 雲が発達する | `CLOUD_DEVELOPING_CONDENSATION_MIN = 25`、`CLOUD_DEVELOPING_DEVELOPMENT_MIN = 30`、`CLOUD_SUPPORT_INSTABILITY_MIN = 35` または `CLOUD_SUPPORT_UPDRAFT_MIN = 45` |
| 雨 | `RAIN_CLOUD_MIN = 35`、`RAIN_PARTICLE_GROWTH_MIN = 28`、`RAIN_PRECIPITATION_MIN = 20` |
| 強い雨 | `HEAVY_RAIN_CLOUD_MIN = 55`、`HEAVY_RAIN_PARTICLE_GROWTH_MIN = 60`、`HEAVY_RAIN_PRECIPITATION_MIN = 55` |
| 雷雲 | `THUNDERCLOUD_CLOUD_MIN = 60`、`THUNDERCLOUD_ICE_PHASE_MIN = 45`、`THUNDERCLOUD_CHARGE_MIN = 30`、`THUNDERCLOUD_INSTABILITY_MIN = 70`、`THUNDERCLOUD_UPDRAFT_MIN = 70` |
| 雷発生 | `LIGHTNING_CLOUD_MIN = 70`、`LIGHTNING_ICE_PHASE_MIN = 65`、`LIGHTNING_CHARGE_MIN = 55`、`LIGHTNING_POTENTIAL_MIN = 50`、`LIGHTNING_INSTABILITY_MIN = 85`、`LIGHTNING_UPDRAFT_MIN = 85` |
| 説明文の高入力／低入力 | `EXPLANATION_HIGH_INPUT_MIN = 70`、`EXPLANATION_LOW_INPUT_MAX = 35` |

状態は `雷発生 → 雷雲 → 強い雨 → 雨 → 雲が発達する → 雲ができ始める → 晴れ` の優先順で、各状態の複数条件を評価します。これは一本道の時間遷移ではありません。入力を下げた場合も同じ純関数で再評価し、適切な状態へ戻ります。

### 科学的仮定と簡略化

- 実際の気温、露点、気圧、鉛直風速、雲底・雲頂高度を入力していないため、上昇気流と不安定さを上昇冷却・鉛直発達の代理にしています。
- 氷相発達度は、雲が冷たい上層へ達し、氷晶・霰・過冷却水滴の衝突が起こりやすくなる度合いの代理です。
- 雷発生可能性は電圧、観測確率、発雷確率ではありません。
- 風、地形、エアロゾル、粒径分布、落下速度、時間発展、局地差は計算していません。
- 雷の詳しい帯電過程には現在も研究されている部分があります。

## 開発中・公開非表示のクモ糸×飛行機モデル

このコードと監査記録は比較研究用に残していますが、現在の公開UIからimport、描画、ナビゲーション、体験カードを外しています。公開利用者は選択できません。

対象は実物旅客機 `Boeing 737-8` です。初期質量 `82,871 kg` は[Boeing公式空港計画資料 Rev K](https://www.boeing.com/content/dam/boeing/boeingdotcom/commercial/airports/acaps/737MAX_RevK.pdf)の最大設計タキシー質量（仕様表の上限）で、写真撮影時の実測質量ではありません。

9入力は出典範囲または明示した教育用範囲へ制限し、次をSI単位で計算します。

```text
gravity = 9.80665 m/s²

rollingResistance = rollingResistanceCoefficient × mass × gravity
slopeForce = mass × gravity × sin(slopeAngle)
accelerationForce = mass × targetAcceleration
requiredForce = rollingResistance + slopeForce + accelerationForce

threadDiameterMeters = threadDiameterMicrometers × 10^-6
threadArea = PI × (threadDiameterMeters / 2)^2
tensileStrengthPa = tensileStrengthMPa × 10^6
singleThreadBreakingForce = tensileStrengthPa × threadArea
effectiveBreakingForcePerThread = singleThreadBreakingForce × attachmentEfficiency
safeForcePerThread = effectiveBreakingForcePerThread / safetyFactor
bundleBreakingForce = threadCount × effectiveBreakingForcePerThread
bundleSafeForce = threadCount × safeForcePerThread
breakingThreadCount = ceil(requiredForce / effectiveBreakingForcePerThread)
requiredThreadCount = ceil(requiredForce / safeForcePerThread)
```

入力範囲と初期値は次のとおりです。資料にない操作範囲は、出典値と混同しないよう教育用仮定と明記しています。

| 入力 | 最小 | 初期 | 最大 | 刻み | 根拠または仮定 |
|---|---:|---:|---:|---:|---|
| 飛行機の質量 | 60,000 kg | 82,871 kg | 82,871 kg | 1 kg | 上限・初期値はBoeing公式の737-8最大設計タキシー質量。下限は感度比較用の教育範囲 |
| 転がり抵抗係数 | 0.015 | 0.020 | 0.020 | 0.001 | FAA掲載資料の乾燥路面・無制動タイヤの一般範囲。737-8固有値ではない |
| 滑走路の傾斜 | 0° | 0° | 1.15° | 0.05° | 水平を初期値とした教育用UI範囲。上限は約2%勾配の感度比較 |
| 目標加速度 | 0.001 m/s² | 0.020 m/s² | 0.050 m/s² | 0.001 m/s² | 低速牽引を比較する教育用仮定 |
| クモ糸の直径 | 8 µm | 10 µm | 11 µm | 0.1 µm | Wu et al. (2018) の測定範囲 |
| クモ糸の引張強度 | 800 MPa | 1,000 MPa | 1,100 MPa | 10 MPa | Wu et al. (2018) の測定範囲 |
| 安全率 | 1 | 3 | 10 | 0.1 | 教育用仮定。航空機牽引設計の規格値ではない |
| 固定効率 | 0 | 0.5 | 1 | 0.05 | 結び目・固定部で力を伝える割合の教育用仮定。0は固定不能 |
| 糸の本数 | 1本 | 1本 | 100,000,000本 | 1本 | 整数。上限は比較計算のためのUI上限で、製造可能性を意味しない |

固定効率0を最初に判定し、その後は破断を安全ゲートとして移動より優先します。

```text
attachmentEfficiency = 0
  → 固定部が力を伝えられない。糸は破断せず、飛行機は動かさない

requiredForce > threadCount × effectiveBreakingForcePerThread
  → 糸が先に破断、飛行機は動かさない

破断はしないが requiredForce > threadCount × safeForcePerThread
  → 安全率不足、飛行機は動かさない

threadCount >= requiredThreadCount かつ破断しない
  → 入力した簡略モデル内でのみ移動条件成立
```

破断表示は、牽引側が必要牽引力まで張力をゆっくり増やす試行を仮定しています。破断力に達する前に引くのを止めた場合は、糸は切れず、飛行機も動きません。

初期値（質量82,871 kg、転がり抵抗係数0.02、水平、目標加速度0.02 m/s²、直径10 µm、引張強度1,000 MPa、安全率3、固定効率0.5）では、必要牽引力は約17,911 N、糸1本の安全使用力は約0.01309 N、必要本数は1,368,312本です。糸1本・2本では絶対に機体を動かしません。

クモ糸の初期物性は[Wu et al. (2018)](https://pubmed.ncbi.nlm.nih.gov/30321988/)のNephila pilipesドラグライン測定範囲（直径8〜11 µm、引張強度800〜1,100 MPa）内です。転がり抵抗係数0.02は[FAA掲載資料](https://www.faa.gov/sites/faa.gov/files/2022-11/AAR85-06.pdf)の乾燥路面・無制動タイヤの範囲を参照した一般仮定で、737-8固有の実測値ではありません。標準重力9.80665 m/s²は[NIST](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)を参照しています。
