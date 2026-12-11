// 솔루션 리디자인(시안 2) 고정 문구·그림. 제품 소개 문구는 관리자 값(GET /api/public/solutions/{slug})을 쓰고,
// 여기에는 화면 틀에 딸린 고정 문구(비교 제목·기능 제목 등)와 아키텍처 그림만 둔다.

/** WHY 블록: 제목(**강조**), 설명, [기존 방식, 제품] 비교 */
export const PITCH = {
  flux: {
    title: "수집 방식이 달라도, **수집 기준은 하나**로",
    lead: "ETL·ESB·API 어느 경로든 FLUX 한 곳에서 실행하고 이력을 남깁니다.",
    rows: [
      ["원천마다 제각각인 수집 방식", "ETL·ESB·API를 같은 작업 모델로 일원화"],
      ["중간에 멈추면 처음부터 다시 수집", "저장 지점부터 이어서 재개"],
      ["어디서 가져온 데이터인지 불분명", "원본 보존 + 수집 결과 목록 대조"],
    ],
  },
  atlas: {
    title: "데이터를 찾는 시간을 줄이고, **믿고 쓰게** 합니다",
    lead: "자산·용어·담당자·계보를 한곳에 모아 검색부터 변경 영향까지 확인합니다.",
    rows: [
      ["위치만 알 뿐 의미와 담당자를 모름", "업무 용어·담당자·분류를 자산에 연결"],
      ["바꾸면 어디에 영향 가는지 모름", "계보로 영향받는 하위 자산 사전 파악"],
      ["권한 없는 자산까지 노출", "검토 승인 후 권한에 맞게만 공개"],
    ],
  },
  prism: {
    title: "오류는 **적재·색인 전에** 잡습니다",
    lead: "규칙 검사와 네 가지 판정으로 후속 처리 기준을 일관되게 만듭니다.",
    rows: [
      ["오류를 적재한 뒤에야 발견", "규칙 검사로 사전에 위반 항목 탐지"],
      ["사람마다 다른 배포 판단", "통과·경고·차단·판정불가로 일관 판정"],
      ["고쳤는지 확인할 방법이 없음", "같은 규칙 재검사와 조치 이력 추적"],
    ],
  },
  relay: {
    title: "흩어진 작업을 **하나의 흐름**으로 운영합니다",
    lead: "수집·변환·검사·적재를 의존성과 품질 판정으로 연결합니다.",
    rows: [
      ["수집·변환·검사·적재가 따로 실행", "의존성이 보이는 하나의 파이프라인"],
      ["품질이 나빠도 그대로 게시", "PRISM 판정에 따라 게시·보류 분기"],
      ["실패하면 전체를 다시 실행", "실패한 단계부터 재처리"],
    ],
  },
  scout: {
    title: "답변에 **근거와 출처**가 있어야 업무에 씁니다",
    lead: "권한 안의 문서에서 구절을 찾아 출처와 함께 전달합니다.",
    rows: [
      ["문서를 일일이 찾아 확인", "구절 단위 벡터 검색으로 근거 탐색"],
      ["권한 밖 문서가 노출될 우려", "검색·반환 두 단계에서 권한 확인"],
      ["답변이 어느 문서 기반인지 모름", "관련 구절과 문서 출처를 함께 제공"],
    ],
  },
  sage: {
    title: "범용 모델을 **우리 업무의 언어**로",
    lead: "업무 데이터로 80억 파라미터 기반 모델을 미세조정하고 독립 평가로 검증합니다.",
    rows: [
      ["범용 모델이 업무 용어·지침과 어긋남", "업무 데이터 기반 미세조정"],
      ["출력 형식이 매번 달라짐", "원하는 출력 형식까지 학습"],
      ["모델이 나아졌는지 알 수 없음", "독립 평가셋으로 후보 비교"],
    ],
  },
  pilot: {
    title: "배포한 뒤에도 **책임지는 LLM 운영**",
    lead: "평가·승인·관측·복구를 한 체계로 관리합니다.",
    rows: [
      ["모델 변경 후 품질 저하 원인 불명", "고정 평가셋 비교와 승인 후 배포"],
      ["문제가 생겨도 되돌릴 버전이 불분명", "이전 버전으로 복구"],
      ["요청 기록에 민감정보가 그대로 저장", "민감정보 처리 후 저장, 품질·지연·오류 관측"],
    ],
  },
  gate: {
    title: "API 접근을 **한 곳에서 통제**합니다",
    lead: "인증·호출량·라우팅·이력을 게이트웨이에 모읍니다.",
    rows: [
      ["서비스마다 따로 인증·정책 관리", "인증·인가를 게이트웨이에서 통합"],
      ["호출 폭주를 제어하기 어려움", "서비스별 호출량 제한(429)"],
      ["장애 지점 추적이 어려움", "응답 코드·지연·요청 ID 기록"],
    ],
  },
};

/** 주요 기능 섹션 제목 */
export const HOW_TITLE = {
  flux: "모으고, 이어서 돌리고,\n대조해서 넘깁니다",
  atlas: "등록하고, 뜻을 붙이고,\n찾게 합니다",
  prism: "검사하고, 판정하고,\n다시 확인합니다",
  relay: "정하고, 조율하고,\n게시합니다",
  scout: "찾고, 권한을 확인하고,\n출처와 함께 건넵니다",
  sage: "학습하고, 평가해서,\n배포 후보로 넘깁니다",
  pilot: "평가하고, 승인해서,\n지켜봅니다",
  gate: "받고, 확인하고,\n기록합니다",
};

/** 제품 소개 위 작은 분류 이름 */
export const SHORT = {
  flux: "데이터 수집", atlas: "메타데이터 카탈로그", prism: "데이터 품질", relay: "데이터 파이프라인",
  scout: "문서 기반 RAG", sage: "업무 특화 LLM", pilot: "LLMOps", gate: "API 게이트웨이",
};

/** FUTURE AI SUITE 라인업·아키텍처 그림의 쉬운 한 줄 역할 */
export const ROLE = {
  flux: "데이터 수집", relay: "처리·적재", atlas: "목록·계보", prism: "품질 검사",
  scout: "문서 근거 검색", sage: "업무 특화 LLM", pilot: "배포·운영 감시", gate: "API 출입 관리",
};

export const GROUP_LABEL = { DATA: ["Data", "데이터 기반"], AI: ["AI", "AI 활용"], SERVICE: ["Service", "서비스 연계"] };

/** 구성도: 단계 번호(0부터)로 강조(key)·다른 제품으로 넘김(ext). scout 은 색인 줄 끝에 저장소를 붙이고 검색 줄로 점선을 잇는다 */
export const DIAGRAM_MARK = {
  flux: [{ key: [2] }],
  atlas: [{ key: [3] }],
  prism: [{ key: [2], ext: [3] }],
  relay: [{ key: [3] }],
  scout: [{ store: "벡터 저장소" }, { key: [1], ext: [4], extSub: "SAGE" }],
  sage: [{ key: [2], ext: [4] }],
  pilot: [{ key: [3] }, { key: [2] }],
  gate: [{ key: [2] }, { key: [1] }],
};

/** 관리 기능 아이콘 (관리 기능 순서대로) */
export const ADMIN_ICONS = {
  flux: ["gear", "retry", "batch", "box"], atlas: ["id", "lock", "search", "tree"],
  prism: ["rule", "check", "play", "alert"], relay: ["flow", "remote", "clock", "worker"],
  scout: ["check", "doccheck", "batch", "find"],
  sage: ["layers", "eval", "chip", "save"], pilot: ["approve", "retry", "history", "chip"],
  gate: ["key", "history", "check", "route"],
};

/** 관리 기능 아이콘 그림 (48 칸, 선 아이콘) */
export const ICON_PATHS = {
  gear: "<circle cx=\"24\" cy=\"24\" r=\"6\"/><path d=\"M24 8v6M24 34v6M8 24h6M34 24h6M12.7 12.7l4.2 4.2M31.1 31.1l4.2 4.2M12.7 35.3l4.2-4.2M31.1 16.9l4.2-4.2\"/>",
  retry: "<path d=\"M36 18a13 13 0 1 0 2 10\"/><path d=\"M38 10v8h-8\"/>",
  batch: "<rect x=\"8\" y=\"8\" width=\"32\" height=\"8\" rx=\"2\"/><rect x=\"8\" y=\"20\" width=\"32\" height=\"8\" rx=\"2\"/><rect x=\"8\" y=\"32\" width=\"32\" height=\"8\" rx=\"2\"/>",
  box: "<path d=\"M24 6l16 8v20l-16 8-16-8V14z\"/><path d=\"M8 14l16 8 16-8M24 22v20\"/>",
  id: "<rect x=\"8\" y=\"10\" width=\"32\" height=\"28\" rx=\"3\"/><circle cx=\"18\" cy=\"22\" r=\"4\"/><path d=\"M12 32c2-5 10-5 12 0M28 20h7M28 27h7\"/>",
  lock: "<rect x=\"12\" y=\"22\" width=\"24\" height=\"18\" rx=\"3\"/><path d=\"M17 22v-5a7 7 0 0 1 14 0v5\"/>",
  search: "<circle cx=\"21\" cy=\"21\" r=\"11\"/><path d=\"M29 29l10 10\"/>",
  tree: "<rect x=\"18\" y=\"6\" width=\"12\" height=\"9\" rx=\"2\"/><rect x=\"6\" y=\"33\" width=\"12\" height=\"9\" rx=\"2\"/><rect x=\"30\" y=\"33\" width=\"12\" height=\"9\" rx=\"2\"/><path d=\"M24 15v9M12 33v-9h24v9\"/>",
  rule: "<rect x=\"10\" y=\"8\" width=\"28\" height=\"32\" rx=\"3\"/><path d=\"M16 18h16M16 25h16M16 32h9\"/>",
  check: "<path d=\"M24 6l14 6v10c0 9-6 15-14 19-8-4-14-10-14-19V12z\"/><path d=\"M18 24l4 4 8-8\"/>",
  play: "<circle cx=\"24\" cy=\"24\" r=\"16\"/><path d=\"M20 17l11 7-11 7z\"/>",
  alert: "<path d=\"M24 8l17 30H7z\"/><path d=\"M24 20v8M24 33v1\"/>",
  flow: "<rect x=\"6\" y=\"18\" width=\"10\" height=\"12\" rx=\"2\"/><rect x=\"32\" y=\"8\" width=\"10\" height=\"12\" rx=\"2\"/><rect x=\"32\" y=\"28\" width=\"10\" height=\"12\" rx=\"2\"/><path d=\"M16 24h8M24 24V14h8M24 24v10h8\"/>",
  remote: "<circle cx=\"24\" cy=\"24\" r=\"16\"/><path d=\"M8 24h32M24 8c5 5 5 27 0 32M24 8c-5 5-5 27 0 32\"/>",
  clock: "<circle cx=\"24\" cy=\"24\" r=\"16\"/><path d=\"M24 14v10l7 5\"/>",
  worker: "<rect x=\"8\" y=\"12\" width=\"32\" height=\"24\" rx=\"3\"/><path d=\"M16 20l5 4-5 4M24 30h8\"/>",
  layers: "<path d=\"M24 6 42 15 24 24 6 15z\"/><path d=\"M6 23l18 9 18-9\"/><path d=\"M6 31l18 9 18-9\"/>",
  eval: "<path d=\"M8 40h32\"/><rect x=\"11\" y=\"26\" width=\"6\" height=\"12\"/><rect x=\"21\" y=\"16\" width=\"6\" height=\"22\"/><rect x=\"31\" y=\"21\" width=\"6\" height=\"17\"/>",
  chip: "<rect x=\"14\" y=\"14\" width=\"20\" height=\"20\" rx=\"3\"/><path d=\"M19 8v6M24 8v6M29 8v6M19 34v6M24 34v6M29 34v6M8 19h6M8 24h6M8 29h6M34 19h6M34 24h6M34 29h6\"/>",
  save: "<path d=\"M10 8h22l6 6v26H10z\"/><path d=\"M16 8v10h14V8M16 40V28h16v12\"/>",
  approve: "<circle cx=\"20\" cy=\"17\" r=\"7\"/><path d=\"M8 40c2-9 18-9 22-3\"/><path d=\"M30 34l4 4 8-8\"/>",
  history: "<path d=\"M10 24a14 14 0 1 0 4-10\"/><path d=\"M8 8v8h8M24 16v9l6 4\"/>",
  key: "<circle cx=\"16\" cy=\"24\" r=\"8\"/><path d=\"M24 24h18M36 24v7M42 24v5\"/>",
  route: "<circle cx=\"10\" cy=\"38\" r=\"4\"/><circle cx=\"24\" cy=\"22\" r=\"4\"/><circle cx=\"38\" cy=\"10\" r=\"4\"/><path d=\"M13 35l8-10M27 19l8-6\"/>",
  doccheck: "<rect x=\"10\" y=\"8\" width=\"28\" height=\"32\" rx=\"3\"/><path d=\"M16 18h16M16 25h12\"/><circle cx=\"34\" cy=\"34\" r=\"7\" class=\"f\"/><path d=\"M31 34l2 2 4-4\" class=\"w\"/>",
  find: "<circle cx=\"20\" cy=\"20\" r=\"10\"/><path d=\"M27 27l11 11\"/><path d=\"M16 20h8\"/>",
};

/** 통합 아키텍처 흐름 그림 (img(slug) → 제품 사진 주소) */
export const archMapSvg = (img) => `<svg viewBox="0 0 1300 600" class="map" role="img" aria-label="원천 시스템에서 데이터를 모아 처리하고 저장한 뒤, AI 제품이 활용하고, GATE을 거쳐 업무 앱에 연결되는 흐름"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" fill="none" stroke="#7C8AA5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><rect x="176" y="24" width="514" height="540" rx="20" class="bd"/><rect x="712" y="24" width="196" height="540" rx="20" class="bd"/><rect x="930" y="24" width="176" height="540" rx="20" class="bd"/><g class="stp"><circle cx="210" cy="62" r="14"/><text x="210" y="67" text-anchor="middle">1</text><text x="234" y="68" class="stl">데이터 준비</text></g><g class="stp"><circle cx="746" cy="62" r="14"/><text x="746" y="67" text-anchor="middle">2</text><text x="770" y="68" class="stl">AI 활용</text></g><g class="stp"><circle cx="964" cy="62" r="14"/><text x="964" y="67" text-anchor="middle">3</text><text x="988" y="68" class="stl">서비스 연결</text></g><g class="ex"><rect x="16" y="218" width="140" height="84" rx="12"/><text x="86.0" y="256" class="en" text-anchor="middle">원천 시스템</text><text x="86.0" y="276" class="er" text-anchor="middle">DB · 파일 · API</text></g><g class="ex"><rect x="554" y="218" width="122" height="84" rx="12"/><text x="615.0" y="256" class="en" text-anchor="middle">업무 저장소</text><text x="615.0" y="276" class="er" text-anchor="middle">승인 데이터·문서</text></g><g class="ex"><rect x="1140" y="218" width="144" height="84" rx="12"/><text x="1212.0" y="256" class="en" text-anchor="middle">업무 앱</text><text x="1212.0" y="276" class="er" text-anchor="middle">사용자 · 외부 시스템</text></g><a href="/solution/flux" class="nd"><rect x="192" y="218" width="150" height="84" rx="12" class="nb"/><image href="${img("flux")}" x="202" y="232" width="44" height="56"/><text x="254" y="256" class="nn">FLUX</text><text x="254" y="276" class="nr">데이터 수집</text></a><a href="/solution/relay" class="nd"><rect x="368" y="218" width="152" height="84" rx="12" class="nb"/><image href="${img("relay")}" x="378" y="232" width="44" height="56"/><text x="430" y="256" class="nn">RELAY</text><text x="430" y="276" class="nr">처리·적재</text></a><a href="/solution/atlas" class="nd"><rect x="192" y="420" width="150" height="84" rx="12" class="nb"/><image href="${img("atlas")}" x="202" y="434" width="44" height="56"/><text x="254" y="458" class="nn">ATLAS</text><text x="254" y="478" class="nr">목록·계보</text></a><a href="/solution/prism" class="nd"><rect x="368" y="420" width="152" height="84" rx="12" class="nb"/><image href="${img("prism")}" x="378" y="434" width="44" height="56"/><text x="430" y="458" class="nn">PRISM</text><text x="430" y="478" class="nr">품질 검사</text></a><a href="/solution/scout" class="nd"><rect x="728" y="150" width="164" height="84" rx="12" class="nb"/><image href="${img("scout")}" x="738" y="164" width="44" height="56"/><text x="790" y="188" class="nn">SCOUT</text><text x="790" y="208" class="nr">문서 근거 검색</text></a><a href="/solution/sage" class="nd"><rect x="728" y="300" width="164" height="84" rx="12" class="nb"/><image href="${img("sage")}" x="738" y="314" width="44" height="56"/><text x="790" y="338" class="nn">SAGE</text><text x="790" y="358" class="nr">업무 특화 LLM</text></a><a href="/solution/pilot" class="nd"><rect x="728" y="450" width="164" height="84" rx="12" class="nb"/><image href="${img("pilot")}" x="738" y="464" width="44" height="56"/><text x="790" y="488" class="nn">PILOT</text><text x="790" y="508" class="nr">배포·운영 감시</text></a><a href="/solution/gate" class="nd"><rect x="942" y="218" width="152" height="84" rx="12" class="nb"/><image href="${img("gate")}" x="952" y="232" width="44" height="56"/><text x="1004" y="256" class="nn">GATE</text><text x="1004" y="276" class="nr">API 출입 관리</text></a><path d="M158 260H188" class="fl" marker-end="url(#ah)"/><path d="M344 260H364" class="fl" marker-end="url(#ah)"/><path d="M522 260H550" class="fl" marker-end="url(#ah)"/><path d="M678 248C700 248 700 192 724 192" class="fl" marker-end="url(#ah)"/><path d="M678 272C700 272 700 342 724 342" class="fl" marker-end="url(#ah)"/><path d="M894 192C916 192 916 250 938 250" class="fl" marker-end="url(#ah)"/><path d="M894 342C916 342 916 270 938 270" class="fl" marker-end="url(#ah)"/><path d="M1096 260H1136" class="fl" marker-end="url(#ah)"/><path d="M444 304V416" class="sd" marker-start="url(#ah)" marker-end="url(#ah)"/><text x="452" y="366" class="sdl">검사 요청·판정</text><path d="M268 304V416" class="sd" marker-end="url(#ah)"/><text x="276" y="366" class="sdl">계보 기록</text><path d="M810 386V446" class="sd" marker-start="url(#ah)" marker-end="url(#ah)"/><text x="818" y="420" class="sdl">평가·배포</text><text x="650" y="592" class="env" text-anchor="middle">모든 구성은 고객 내부망 또는 고객 클라우드에 설치됩니다</text></svg>`;

/** 통합 아키텍처 "하나로 쓰면 달라지는 점" */
export const ARCH_WHY = [
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"k\" x=\"20\" y=\"44\" width=\"84\" height=\"62\" rx=\"12\"/><text x=\"62\" y=\"80\" class=\"tw2\" text-anchor=\"middle\">업무 저장소</text><path d=\"M108 66C124 66 124 51 140 51\" class=\"ar\"/><path d=\"M134 45l7 6-7 6\" class=\"arh\"/><path d=\"M108 84C124 84 124 99 140 99\" class=\"ar\"/><path d=\"M134 93l7 6-7 6\" class=\"arh\"/><rect class=\"cd\" x=\"148\" y=\"34\" width=\"76\" height=\"34\" rx=\"9\"/><text x=\"186\" y=\"55\" class=\"tc\" text-anchor=\"middle\">SCOUT</text><rect class=\"cd\" x=\"148\" y=\"82\" width=\"76\" height=\"34\" rx=\"9\"/><text x=\"186\" y=\"103\" class=\"tc\" text-anchor=\"middle\">SAGE</text></svg>",
    "title": "한 번 쌓고 함께 씁니다",
    "text": "같은 업무 저장소를 문서 검색과 모델 학습이 함께 씁니다."
  },
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"ln2\" x=\"18\" y=\"30\" width=\"64\" height=\"22\" rx=\"6\"/><rect class=\"ln2\" x=\"18\" y=\"64\" width=\"64\" height=\"22\" rx=\"6\"/><rect class=\"ln2\" x=\"18\" y=\"98\" width=\"64\" height=\"22\" rx=\"6\"/><path d=\"M86 41H108M86 75H98M86 109H108\" class=\"ar\"/><rect class=\"k\" x=\"112\" y=\"22\" width=\"18\" height=\"106\" rx=\"5\"/><text x=\"121\" y=\"142\" class=\"ts\" text-anchor=\"middle\">PRISM</text><circle cx=\"99\" cy=\"75\" r=\"9\" class=\"red\"/><path d=\"M95.5 71.5l7 7M102.5 71.5l-7 7\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M134 41H156M134 109H156\" class=\"ar\"/><path d=\"M150 35l7 6-7 6M150 103l7 6-7 6\" class=\"arh\"/><rect class=\"okb\" x=\"162\" y=\"30\" width=\"62\" height=\"22\" rx=\"11\"/><text x=\"193\" y=\"45\" class=\"tg\" text-anchor=\"middle\">게시</text><rect class=\"okb\" x=\"162\" y=\"98\" width=\"62\" height=\"22\" rx=\"11\"/><text x=\"193\" y=\"113\" class=\"tg\" text-anchor=\"middle\">게시</text></svg>",
    "title": "검사를 통과한 데이터만",
    "text": "PRISM 판정에 따라 게시하고, ATLAS이 계보를 남깁니다."
  },
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"cd\" x=\"14\" y=\"22\" width=\"60\" height=\"28\" rx=\"8\"/><text x=\"44\" y=\"41\" class=\"ts\" text-anchor=\"middle\">업무 앱</text><rect class=\"cd\" x=\"14\" y=\"61\" width=\"60\" height=\"28\" rx=\"8\"/><text x=\"44\" y=\"80\" class=\"ts\" text-anchor=\"middle\">업무 앱</text><rect class=\"cd\" x=\"14\" y=\"100\" width=\"60\" height=\"28\" rx=\"8\"/><text x=\"44\" y=\"119\" class=\"ts\" text-anchor=\"middle\">외부</text><path d=\"M78 36C92 36 92 66 104 66M78 75H104M78 114C92 114 92 84 104 84\" class=\"ar\"/><rect class=\"bl\" x=\"106\" y=\"48\" width=\"64\" height=\"54\" rx=\"12\"/><text x=\"138\" y=\"80\" class=\"tw2\" text-anchor=\"middle\">GATE</text><path d=\"M174 64H190M174 86H190\" class=\"ar\"/><path d=\"M185 58l7 6-7 6M185 80l7 6-7 6\" class=\"arh\"/><rect class=\"cd\" x=\"196\" y=\"52\" width=\"32\" height=\"22\" rx=\"6\"/><text x=\"212\" y=\"67\" class=\"tc2\" text-anchor=\"middle\">API</text><rect class=\"cd\" x=\"196\" y=\"76\" width=\"32\" height=\"22\" rx=\"6\"/><text x=\"212\" y=\"91\" class=\"tc2\" text-anchor=\"middle\">API</text></svg>",
    "title": "출입은 한 곳에서",
    "text": "인증과 호출량을 GATE 한 곳에서 관리합니다."
  },
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"ln2\" x=\"70\" y=\"24\" width=\"100\" height=\"26\" rx=\"7\"/><text x=\"120\" y=\"42\" class=\"ts\" text-anchor=\"middle\">서비스 연계</text><rect class=\"ln2\" x=\"52\" y=\"58\" width=\"136\" height=\"26\" rx=\"7\"/><text x=\"120\" y=\"76\" class=\"ts\" text-anchor=\"middle\">AI 활용</text><rect class=\"bl\" x=\"34\" y=\"92\" width=\"172\" height=\"28\" rx=\"7\"/><text x=\"120\" y=\"111\" class=\"tw2\" text-anchor=\"middle\">데이터 기반부터</text><path d=\"M218 116V34\" class=\"dsh\"/><path d=\"M212 40l6-7 6 7\" class=\"arh\"/></svg>",
    "title": "필요한 것부터 시작",
    "text": "묶음 단위로 도입하고 단계적으로 넓힐 수 있습니다."
  }
];
