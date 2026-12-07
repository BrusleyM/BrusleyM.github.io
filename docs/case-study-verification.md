# Case study verification

Drafts: `ping-pong-vr` and `framework` in `src/data/caseStudies.ts`, both `status: "draft"`. Only entries with `status: "published"` get a home-page link and a static page (`src/data/publishedCaseStudies.ts`), so the drafts 404 until the status is changed to `"published"`.

Paths: PP = repository `BrusleyM/Ping-Pong` (`Assets/_Project/Scripts` for code), FW = repository `BrusleyM/Framework` with submodules `Assets/Framework Package` (`BrusleyM/Framework-package`) and `Assets/Framework Core` (`BrusleyM/Framework-core`). PR numbers are in `BrusleyM/Ping-Pong` unless stated. Mark each row OK or fix it.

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
| Tutorial teaches controls and rules in the headset | PR 162, `Tutorial/TutorialPlan.cs` stages Intro, Controllers, Rules, Play, Finish |
| Tutorial lights table halves | PR 165, PR 167 |
| Tutorial reacts to what the player already did | PR 176 |
| Tutorial ends with scoring rule and congratulations | PR 179 |
| Tutorial built on the Framework sequencer | PR 89, 91; `Tutorial/TutorialPlan.cs` (`using Framework.Sequencing`); `PingPong.Tutorial.asmdef` |
| Pure rules core, no references | `Assets/_Project/Scripts/Core/PingPong.Core.asmdef` (`references: []`); PR 44, 71 |
| Rules such as let serves and serving order are code shared by all play modes (problem section) | `Assets/_Project/Scripts/Core/Rules/MatchRulesEngine.cs`, `Serving.cs`; PR 61, 126, 128, 129. **Partly inferred from structure, confirm wording** |
| Assemblies Core, Gameplay, Presentation, Tutorial, Platform.Input/Meta/Network/Online | `Scripts/**/*.asmdef` |
| Let serves, serving rules | PR 61, 126; `Core/Rules/Serving.cs` |
| Technologies list incl. Input System, XR Hands, NGO | `Packages/manifest.json` |
| Release pipeline to Meta | `HANDOFF.md` (Develop/Staging/Production, upload to Meta ALPHA/BETA); PR 64, 74 |

## Framework

| Claim in draft | Source |
|---|---|
| Two packages: sequencer and core | `Assets/Framework Package/package.json` (`com.vishnu.framework.sequencer` 4.0.0), `Assets/Framework Core/package.json` (`com.vishnu.framework.core` 1.2.0); `.gitmodules` |
| Sequencer tells a guided flow as stages and steps; skip, rewind, pause, restart, cancel with clean-up | `Framework Package/README.md` (intro, Stages) |
| Pure C# core, no engine references, caller supplies time | same README, Layers table (`Framework.Sequencing.Core`) |
| Steps finish on events and conditions; the caller drives time (`Advance(deltaSeconds)`) | same README, "Tell a sequence in code" and "Steps that wait for the player" |
| Skip, go back, pause, restart, cancel, with clean-up of the running step | same README, "Behaviour worth knowing" and Stages |
| Unity layer: `SequentialTask`, `GuidedTask`, XR condition | same README, Layers table |
| Core package: check points, outlines, timers, tools | `Framework Core/README.md` Contents table |
| Forklift training scene: pre-use check, lockout/tagout, operation; check points check parts in order; outline | FW `Assets/ForkliftTraining/README.md` |
| Forklift model made in Blender | `ForkliftTraining/CREDITS.md`; source `Models/Source~/ForkliftDetailed.blend` |
| Card copy "used in a forklift training scene and the Ping-Pong VR tutorial" | the two rows above and below |
| Ping-Pong tutorial runs on the sequencer | see Ping-Pong table; Ping-Pong manifest pins sequencer v4.0.0 and core v1.2.0 |
| Automated tests | many `*.Tests` asmdefs in FW; package README test sections |
| Package releases | `Framework Package/CHANGELOG.md` (4.0.0 dated 2026-11-20); `Framework Core/README.md` CI and releases |
| Technologies: URP, XR Interaction Toolkit | READMEs ("requires URP"; `Framework.Sequencing.Xr` needs XRI 3.x) |

## Not verified, need from Brusley

1. **Role and contributors.** No Role section is shown for either draft or for NEOXR. `git shortlog -sne --all` in Ping-Pong lists commits under three "Vishnu" identities (about 541), two other people (4 commits: tebatsomaapola, Mahlatse Seloane) and CI bots. Framework (test project) is all "Vishnu" plus bots; Framework-package and Framework-core likewise. I assumed the "Vishnu" identities are you: confirm, and write the role you want shown (contributors exist on Ping-Pong).
2. **Framing in the problem sections** ("one game, three kinds of opponent", "the tutorial teaches the controls and the rules"; Framework "a guided flow as one reusable runner") is my reading of the code and READMEs, not a statement from you. Confirm or reword.
3. **Timeline, team size, dates, outcomes.** None in the drafts and none found. Add only what you can state.
4. **Meta XR SDK version.** `HANDOFF.md` says 78, Notion says 205, the manifest says 209. The draft names no version.
5. **Is online play live for players?** A reviewer reports the online button is disabled in the game, so the home-page card no longer mentions online play. The Ping-Pong draft (tagline, overview, objectives) still does and must be reworded or confirmed before it is published. PR 150 is merged, but I did not check the Meta release state. `HANDOFF.md` is dated 2026-11-13 and is out of date.
6. **Notion.** Only the Ping Pong task database schema and Framework page search snippets were read, not task rows or ticket bodies. Nothing in the drafts relies on Notion.
7. **Technologies for NEOXR** come from the existing page content, not from a source I checked.
8. **Screenshots, video, store or repo links** for both projects.
9. Whether the forklift training is for a client or personal. Nothing in the drafts says.
