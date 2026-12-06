# Case study verification

Drafts: `ping-pong-vr` and `framework` in `src/data/caseStudies.ts`. Both have `hasCaseStudy: false` in `src/data/content.ts`, and `generateStaticParams` only builds slugs whose project has `hasCaseStudy: true`, so the drafts are not published (the URL 404s) until you flip the flag.

Paths: PP = `/Users/neoxr/Projects/Ping-Pong`, FW = `/Users/neoxr/Projects/Framework`. PR numbers are in `BrusleyM/Ping-Pong` unless stated. Mark each row OK or fix it.

## Ping-Pong VR

| Claim in draft | Source |
|---|---|
| Product name "Ping Pong Mania" | PP `ProjectSettings/ProjectSettings.asset` productName |
| Table-tennis game for Meta Quest | PP `HANDOFF.md` line 3 |
| Unity 6, OpenXR, Meta XR SDK | PP `HANDOFF.md`; `ProjectVersion.txt` 6000.3.9f1; `Packages/manifest.json` (`com.unity.xr.openxr`, `com.meta.xr.sdk.all`) |
| Solo vs AI | PP `HANDOFF.md`; PR 57, 58, 160, 168 |
| Same-Wi-Fi play | PR 131 (lobby), PR 129 (Netcode for GameObjects); `Platform/Network/NgoNetworkMatch.cs`, `LanDiscovery.cs` |
| Online play through Photon Fusion | PR 150; `Platform/Online/PhotonNetworkMatch.cs` (uses `Fusion`, `NetworkRunner`) |
| Voice chat online | PR 158; `Platform/Online/OnlineVoiceRig.cs`; manifest `com.photonengine.voice-fusion` |
| Optional passthrough | `Platform/Meta/MetaPassthrough.cs`; PR 56 (mode menu lists passthrough) |
| Guided tutorial, sent to new player the first time | PR 166 (first run), PR 162 (rules, started from menu), `Scripts/Tutorial/` |
| Tutorial lights table halves | PR 165, PR 167 |
| Tutorial reacts to what the player already did | PR 176 |
| Tutorial ends with scoring rule and congratulations | PR 179 |
| Tutorial built on the Framework sequencer | PR 89, 91; `Tutorial/TutorialPlan.cs` (`using Framework.Sequencing`); `PingPong.Tutorial.asmdef` |
| Pure rules core, no references | `Core/PingPong.Core.asmdef` (`references: []`); PR 44, 71 |
| Same logic for solo, LAN and online | PR 128 (rules ready for host-authoritative network), PR 129; `Core/Rules/MatchRulesEngine.cs`. **Partly inferred from structure, confirm wording** |
| Assemblies Core, Gameplay, Presentation, Tutorial, Platform.Input/Meta/Network/Online | `Scripts/**/*.asmdef` |
| Let serves, serving rules | PR 61, 126; `Core/Rules/Serving.cs` |
| Technologies list incl. Input System, XR Hands, NGO | `Packages/manifest.json` |
| Release pipeline to Meta | `HANDOFF.md` (Develop/Staging/Production, upload to Meta ALPHA/BETA); PR 64, 74 |

## Framework

| Claim in draft | Source |
|---|---|
| Two packages: sequencer and core | FW `Assets/Framework Package/package.json` (`com.vishnu.framework.sequencer` 4.0.0), `Assets/Framework Core/package.json` (`com.vishnu.framework.core` 1.2.0); `.gitmodules` |
| Sequencer tells a guided flow as stages and steps; skip, rewind, pause, restart, cancel with clean-up | `Framework Package/README.md` (intro, Stages) |
| Pure C# core, no engine references, caller supplies time | same README, Layers table (`Framework.Sequencing.Core`) |
| Steps finish through events and conditions | same README, "Steps that wait for the player" |
| Unity layer: `SequentialTask`, `GuidedTask`, XR condition | same README, Layers table |
| Core package: check points, outlines, timers, tools | `Framework Core/README.md` Contents table |
| Forklift training scene: pre-use check, lockout/tagout, operation | FW `Assets/ForkliftTraining/README.md` |
| Forklift model made in Blender | `ForkliftTraining/CREDITS.md`; source `Models/Source~/ForkliftDetailed.blend` |
| Ping-Pong tutorial runs on the sequencer | see Ping-Pong table; Ping-Pong manifest pins sequencer v4.0.0 and core v1.2.0 |
| Automated tests | many `*.Tests` asmdefs in FW; package README test sections |
| Package releases | `Framework Package/CHANGELOG.md` (4.0.0 dated 2026-11-20); `Framework Core/README.md` CI and releases |
| Technologies: URP, XR Interaction Toolkit | READMEs ("requires URP"; `Framework.Sequencing.Xr` needs XRI 3.x) |

## Not verified, need from Brusley

1. **Role.** Git history was not attributed (author summary failed to run); every Role line is a guess from the code. Confirm what you personally built, in both projects.
2. **Framework role lines** "Forklift model in Blender" and "Package architecture": CREDITS says Blender, not who made it.
3. **Timeline, team size, dates, outcomes.** None in the drafts and none found. Add only what you can state.
4. **Meta XR SDK version.** `HANDOFF.md` says 78, Notion says 205, manifest says 209. The draft names no version.
5. **Is online play live for players?** PR 150 is merged, but I did not check the Meta release state. `HANDOFF.md` is dated 2026-11-13 and is out of date.
6. **Notion.** Only the Ping Pong task database schema and Framework page search snippets were read, not task rows or ticket bodies. Nothing in the drafts relies on Notion.
7. **"Industrial digital-twin pipeline"** (the Framework card text in `content.ts`): I found a training scene, not a digital twin. The card wording is unverified; I did not change it.
8. **Screenshots, video, store or repo links** for both projects.
9. Whether the forklift training is for a client or personal. Nothing in the drafts says.
