# Stealth Matrix v2.1 · macOS

[中文对比页](https://ui-mate.github.io/app/compare/?lang=zh-CN) · [Comparison](https://ui-mate.github.io/app/compare/?lang=en) · [Results CSV](results.csv)

这是 UI-Mate 团队在 2026 年 11 月 16–19 日测得的 328 项单步操作。公开内容包括用例定义、脱敏观测、逐项结果和计分代码。运行下面的命令即可离线复算。重新控制 Mac 实测需要另备驱动、测试应用与观察器。本目录未包含这些组件、原始截图或运行日志。

This is a historical comparison of individual driver actions by the UI-Mate team. It measures effects, including where input landed. It does not measure model planning, task success or speed. The UI-Mate builds predate v0.4.19.

## Reproduce the scores

Use Node.js 22 or later. No package installation, accounts, permissions, network or desktop access are needed for replay. From this directory run

```sh
node --test score.test.mjs
node replay.mjs
```

Replay recomputes every verdict from [observations.json](observations.json) using [classify.mjs](classify.mjs), checks all 984 slots against [results.csv](results.csv) and prints the same counts the site derives with [score.mjs](score.mjs). The 966 recorded observations and 18 missing records cover these 328 cases.

| Driver | Background | Foreground | Completed | Incomplete | Violation | Unknown |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| UI-Mate | 225 | 49 | 274 | 37 | 3 | 14 |
| Codex Computer Use | 215 | 7 | 222 | 57 | 23 | 26 |
| trycua/cua-driver | 161 | 3 | 164 | 141 | 11 | 12 |

## How to read the cases

`summarizeByAction(rows, group)` in [score.mjs](score.mjs) groups each case by the middle ID prefix, for example `TXT` in `K3.TXT-02.input`. The 15 families cover the 328 cases once. Mixed text (`TXT-02`) is a subset of `TXT`. The violation count is a separate outcome across all actions in the selected group. A lower count is better.

[Cases](cases.json) use stable IDs with a target, a capability and a variant. Each includes a driver action and a plausible wrong effect to reject. Conditions, fixture arrangement, preparation steps, timing, simulated concurrent input and follow-ups appear where applicable. Substitute a fresh synthetic marker for `$token`. Observe the effect independently of the driver's receipt. For example, in `S1.PTR-01.digitAfterFour`, clear Calculator, enter 4 and click 7 once. Check for 47. Both 4 and 477 fail.

| Group | Targets | Cases |
| --- | --- | ---: |
| Native | K1 and K5 AppKit fixtures, K2 SwiftUI fixture, T1 TextEdit, T2 Script Editor, A1 Preview, S1 Calculator | 158 |
| Electron | K3 Electron fixture, E1 VS Code | 89 |
| Chrome | B1 Chrome with a separate profile and a test page | 81 |

The test host ran macOS 27.2.1 on Apple silicon. The harness scripted the drivers directly with fixed targets. UI-Mate used Stealth with automatic foreground fallback. The other columns used Codex Computer Use 26.1111.21308 via Codex CLI 0.166.0 and cua-driver 0.47.19 in background mode. All counts reflect the routes used in this experiment. Other modes, app state and newer builds may give different results.

## Counting rules and limits

- The November 19 table uses the latest eligible host record for each driver and case. It combines runs on different days. Of 322 UI-Mate records, 317 used the November 19 development build and 5 came from earlier builds. The team tuned UI-Mate on parts of this set, including TextEdit and Script Editor.
- The inventory includes 9 exploratory cases marked in the JSON. It excludes SDL, negative controls and separate lifecycle and isolation contract tests. Some actions only apply to particular drivers. Keep the same 328 slots per driver, including missing observations. A smaller comparison restricted to the 296 cases with three determinate results gives 262, 221 and 155 completions respectively.
- A completion is a background or foreground pass. The main action determines the phase, including brief foreground switches. Preparation and cleanup may use another phase. The historical table includes weak-evidence passes, marked with the suffix `_WEAK` (3 UI-Mate, 2 Codex).
- Incomplete covers MISS, REFUSED, UNSUPPORTED and PREP_FAILED. Refusing an action may be appropriate. Two classifier versions label unsuccessful driver preparation differently. The November 15 rules keep PREP_FAILED for the earlier observations marked `legacyPrep`. The November 17 rules can return MISS. Neither earns credit.
- UNSAFE means a test rule fired, such as unexpected input or failure to restore focus. It is separate from ordinary misses. Unknown covers N/A, INCONCLUSIVE and NO_RECORD. These outcomes earn no credit.
- Each observation row contains the ID followed by UI-Mate, Codex and cua-driver inputs. A null entry means no record. Inputs preserve scoring signals, including effect checks, action phases and counts. Free text and process identities have been reduced to flags or anonymous identifiers. The expected-effect flag comes from the original observer. Offline replay verifies classification and totals. A new live measurement would require the original fixture environment, drivers, adapters and observers, which are outside this export.

[MIT](LICENSE) applies to the test definitions and scoring software in this directory. The results are published as historical measurements. The application and other website content are outside this license.
