# JoyLab Ops Plugin V0.1

JoyLab의 **Research → Publish QA → Distribution** 흐름을 3개 Skill로 묶은 Codex 호환 Plugin입니다.

## Structure

```text
plugins/joylab-ops/
├── .codex-plugin/
│   └── plugin.json
├── .mcp.json
├── README.md
└── skills/
    ├── research/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    ├── publish-qa/
    │   ├── SKILL.md
    │   └── agents/openai.yaml
    └── distribution/
        ├── SKILL.md
        └── agents/openai.yaml
```

## V0.1 scope

- **research**: 주제 정의 → 근거 수집 → 사실/해석 분리 → JoyLab Article 초안
- **publish-qa**: frontmatter → image manifest → internal links → build → hero gate → merge readiness
- **distribution**: Article → Threads/X/LinkedIn/Naver review pack → DRAFT 상태 유지

## Invocation (user-invoked / model-invoked)

세 스킬 모두 **user-invoked**입니다. JoyLab 발행 흐름은 `Research → Publish QA → Distribution` 한 줄기로 길게 돌고 중간에 사람 승인 지점(게시·배포)이 있어서, **모델이 스스로 시작하면 안 되는 작업**입니다. `SKILL.md`의 `disable-model-invocation: true`와 `agents/openai.yaml`의 `policy.allow_implicit_invocation: false`를 함께 두어 Claude Code와 Codex에서 같은 방식으로 동작하게 합니다.

| 스킬 | 호출 방식 | 이유 |
| --- | --- | --- |
| `research` | user-invoked | 조사 → 초안 → 사전 QA를 길게 도는 제작 파이프라인. 시작은 사람의 편집 결정 |
| `publish-qa` | user-invoked | 빌드·Hero gate를 실제로 돌리는 발행 직전 검증 게이트 |
| `distribution` | user-invoked | 외부 채널 문구 생성. 사람 승인 전 자동 게시 금지 |

- **user-invoked 여럿은 서로를 호출할 수 없습니다.** 다음 단계는 Skill tool 호출 문장이 아니라 "사용자에게 `publish-qa` 실행을 요청합니다"처럼 사람이 실행할 문장으로 적습니다.
- 모델이 대화 맥락에서 스스로 꺼내야 하는 조회·규율 스킬(예: `yt-analyze`, 프로젝트 `AGENTS.md`가 라우팅하는 계약 문서)은 이 플러그인에 넣지 않고 model-invoked로 둡니다.

### 동기화 규약

스킬을 **추가·개명·삭제하거나 호출 방식을 바꾸면** 같은 변경에서 아래를 함께 고칩니다.

1. `skills/<name>/SKILL.md` frontmatter (`name` · `description` · `disable-model-invocation`)
2. `skills/<name>/agents/openai.yaml` (`interface` · `policy`) — 두 하네스에서 같게 user-invoked 또는 model-invoked
3. 이 README의 Structure·Invocation 표
4. `.codex-plugin/plugin.json`의 `interface.defaultPrompt` (사용자에게 보여줄 진입 문장이 바뀌었을 때)

낡은 라우터는 거짓말하는 라우터입니다. 표에 없는 스킬이 생겼거나 이미 없는 스킬이 표에 남아 있으면 그 변경은 끝난 것이 아닙니다.

## Guardrails

1. 공개 전 사실과 해석을 분리합니다.
2. 수치·출처를 추측해서 채우지 않습니다.
3. 원본 Article을 canonical source로 유지합니다.
4. Build/QA가 실패하면 Merge 또는 배포를 진행하지 않습니다.
5. Distribution은 기본적으로 DRAFT이며 사람 승인 전 자동 게시하지 않습니다.
6. 위험한 외부 쓰기 작업은 별도 승인 지점을 둡니다.

## Local test

Plugin을 로컬 Plugin 소스로 등록한 뒤 새 Codex 대화에서 아래처럼 호출합니다.

```text
$joylab-ops 새 AI 생산성 주제를 Research Skill로 조사하고 JoyLab 초안을 만들어줘.
```

```text
$joylab-ops codex-goal-mode-guide-2026 Article의 Publish QA를 실행해줘.
```

```text
$joylab-ops codex-goal-mode-guide-2026의 Distribution review pack을 만들어줘.
```

V0.1의 `.mcp.json`은 빈 `mcpServers` 객체를 유지합니다. Research/Publish/Distribution의 로컬 계약이 안정화된 뒤 외부 MCP를 최소 권한으로 추가합니다.
