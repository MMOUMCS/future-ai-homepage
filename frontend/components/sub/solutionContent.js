// 솔루션 리디자인(시안 2) 고정 문구·그림. 제품 소개 문구는 관리자 값(GET /api/public/solutions/{slug})을 쓰고,
// 여기에는 화면 틀에 딸린 고정 문구(비교 제목·기능 제목 등)와 아키텍처 그림만 둔다.

/** WHY 블록: 제목(**강조**), 설명, [기존 방식, 제품] 비교 */
export const PITCH = {
  flux: {
    title: "반복 업무는 FLUX에게, **사람은 판단에** 집중",
    lead: "접수부터 전달까지 정해진 업무를 자동으로 처리하고, 예외만 담당자에게 넘깁니다.",
    rows: [
      ["같은 순서의 업무를 매번 손으로 처리", "업무 흐름을 한 번 그려 두고 자동 실행"],
      ["담당자가 자리를 비우면 처리가 멈춤", "예약·조건 실행으로 공백 없이 처리"],
      ["누가 언제 처리했는지 기록이 흩어짐", "단계별 처리 이력을 자동으로 기록"],
    ],
  },
  atlas: {
    title: "조직의 지식을 하나로, **더 스마트하게**",
    lead: "흩어진 문서를 지식 카드로 정리하고, 누구나 말로 물어 찾게 합니다.",
    rows: [
      ["자료가 부서 폴더와 메신저에 흩어짐", "지식 허브 한곳에 주제별로 정리"],
      ["긴 문서를 처음부터 읽어야 함", "핵심만 담은 요약 지식 카드"],
      ["담당자가 바뀌면 노하우가 사라짐", "작성자·갱신 이력과 함께 보존"],
    ],
  },
  prism: {
    title: "데이터를 넘어, **더 깊은 인사이트**로",
    lead: "질문 한 줄로 분석하고, 변화의 의미까지 리포트로 정리합니다.",
    rows: [
      ["분석을 요청하고 며칠씩 기다림", "말로 묻고 바로 받는 분석 결과"],
      ["숫자는 있는데 의미를 읽기 어려움", "변화 지점과 원인 후보를 함께 제시"],
      ["매번 같은 보고서를 손으로 작성", "주기별 인사이트 리포트 자동 작성"],
    ],
  },
  relay: {
    title: "사람과 시스템을 잇는, **지능형 협업**",
    lead: "대화·파일·시스템 알림을 한 공간에 모으고, AI가 할 일까지 정리합니다.",
    rows: [
      ["메일·메신저·문서에 맥락이 흩어짐", "프로젝트별 협업 공간 하나로"],
      ["시스템 알림이 담당자에게 늦게 닿음", "알림을 담당자 대화방으로 바로 전달"],
      ["회의가 끝나면 할 일이 흐지부지", "AI 요약과 할 일·담당자 자동 정리"],
    ],
  },
  scout: {
    title: "위험은 미리 감지하고, **대응은 더 빠르게**",
    lead: "실시간 지표에서 이상 징후를 찾아 위험도에 맞게 알립니다.",
    rows: [
      ["사람이 화면을 계속 지켜봐야 함", "AI가 24시간 지표를 감시"],
      ["사고가 난 뒤에야 알아챔", "평소와 다른 패턴을 미리 경보"],
      ["누구에게 알릴지 매번 판단", "위험도별 담당자·채널 자동 지정"],
    ],
  },
  sage: {
    title: "더 나은 결정을 위한, **지능형 조언자**",
    lead: "흩어진 근거를 모아 대안을 비교하고, 판단의 이유까지 남깁니다.",
    rows: [
      ["근거를 찾느라 보고서를 뒤짐", "안건별 근거를 한 장으로 정리"],
      ["대안마다 비교 기준이 다름", "같은 기준으로 만든 대안 비교표"],
      ["왜 그렇게 결정했는지 남지 않음", "결정과 이유를 이력으로 보관"],
    ],
  },
  pilot: {
    title: "복잡한 운영도, **AI가 더 스마트하게**",
    lead: "절차서대로 상황을 진단하고, 승인된 범위의 조치를 스스로 실행합니다.",
    rows: [
      ["숙련자가 없으면 대응이 늦어짐", "절차서를 학습해 바로 진단·조치"],
      ["자동화가 어디까지 해도 되는지 불안", "승인 범위 밖 조치는 사람이 확인"],
      ["교대 때 인수인계가 빠짐", "조치 결과로 운영 보고서 자동 작성"],
    ],
  },
  gate: {
    title: "AI의 안전한 접근, **그리고 신뢰**",
    lead: "누가 어떤 AI를 쓰는지 확인하고, 민감정보가 밖으로 나가지 않게 지킵니다.",
    rows: [
      ["직원마다 다른 AI 서비스를 제각각 사용", "승인된 AI만 사내 계정으로 접근"],
      ["기밀이 AI에 그대로 전송될 우려", "민감정보를 가리거나 막은 뒤 전달"],
      ["사용 내역을 확인할 방법이 없음", "요청·응답 이력 기록과 위반 알림"],
    ],
  },
};

/** 주요 기능 섹션 제목 */
export const HOW_TITLE = {
  flux: "그리고, 맡기고,\n기록합니다",
  atlas: "모으고, 요약하고,\n찾게 합니다",
  prism: "묻고, 짚어 주고,\n정리합니다",
  relay: "모으고, 잇고,\n정리합니다",
  scout: "지켜보고, 감지하고,\n알립니다",
  sage: "모으고, 비교하고,\n남깁니다",
  pilot: "진단하고, 조치하고,\n보고합니다",
  gate: "확인하고, 지키고,\n기록합니다",
};

/** 제품 소개 위 작은 분류 이름 */
export const SHORT = {
  flux: "업무 자동화", atlas: "지식 허브", prism: "데이터 분석", relay: "협업 플랫폼", scout: "실시간 모니터링", sage: "의사결정 지원", pilot: "자율 운영", gate: "AI 접근 제어",
};

/** FUTURE AI SUITE 라인업·아키텍처 그림의 쉬운 한 줄 역할 */
export const ROLE = {
  flux: "업무 자동화", atlas: "지식 허브", prism: "분석·인사이트", relay: "협업 연결", scout: "실시간 감시", sage: "의사결정 지원", pilot: "자율 운영", gate: "AI 접근 제어",
};

export const GROUP_LABEL = { DATA: ["Work", "업무·지식"], AI: ["Ops", "지능형 운영"], SERVICE: ["Security", "보안·접근"] };

/** 구성도: 단계 번호(0부터)로 강조(key)·다른 제품으로 넘김(ext). scout 은 감시 줄 끝에 저장소를 붙인다 */
export const DIAGRAM_MARK = {
  flux: [{ key: [2] }],
  atlas: [{ key: [2] }],
  prism: [{ key: [2] }],
  relay: [{ key: [1] }],
  scout: [{ key: [2], store: "지표 저장소" }, { key: [0], ext: [2], extSub: "PILOT" }],
  sage: [{ key: [2], ext: [4] }],
  pilot: [{ key: [3] }, { key: [2] }],
  gate: [{ key: [2] }, { key: [1] }],
};

/** 관리 기능 아이콘 (관리 기능 순서대로) */
export const ADMIN_ICONS = {
  flux: ["flow", "clock", "alert", "history"],
  atlas: ["tree", "lock", "approve", "clock"],
  prism: ["remote", "rule", "eval", "approve"],
  relay: ["layers", "route", "alert", "save"],
  scout: ["remote", "alert", "route", "history"],
  sage: ["search", "eval", "approve", "save"],
  pilot: ["rule", "approve", "history", "clock"],
  gate: ["key", "lock", "history", "check"],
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
export const archMapSvg = (img) => `<svg viewBox="0 0 1300 600" class="map" role="img" aria-label="업무 시스템의 일을 자동으로 처리하고 지식과 인사이트로 쌓은 뒤, 지능형 운영 제품이 활용하고, GATE를 거쳐 사용자에게 연결되는 흐름"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" fill="none" stroke="#7C8AA5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><rect x="176" y="24" width="514" height="540" rx="20" class="bd"/><rect x="712" y="24" width="196" height="540" rx="20" class="bd"/><rect x="930" y="24" width="176" height="540" rx="20" class="bd"/><g class="stp"><circle cx="210" cy="62" r="14"/><text x="210" y="67" text-anchor="middle">1</text><text x="234" y="68" class="stl">업무·지식</text></g><g class="stp"><circle cx="746" cy="62" r="14"/><text x="746" y="67" text-anchor="middle">2</text><text x="770" y="68" class="stl">지능형 운영</text></g><g class="stp"><circle cx="964" cy="62" r="14"/><text x="964" y="67" text-anchor="middle">3</text><text x="988" y="68" class="stl">보안 접근</text></g><g class="ex"><rect x="16" y="218" width="140" height="84" rx="12"/><text x="86.0" y="256" class="en" text-anchor="middle">업무 시스템</text><text x="86.0" y="276" class="er" text-anchor="middle">문서 · 데이터 · 일정</text></g><g class="ex"><rect x="554" y="218" width="122" height="84" rx="12"/><text x="615.0" y="256" class="en" text-anchor="middle">지식·근거</text><text x="615.0" y="276" class="er" text-anchor="middle">정리된 지식·지표</text></g><g class="ex"><rect x="1140" y="218" width="144" height="84" rx="12"/><text x="1212.0" y="256" class="en" text-anchor="middle">사용자</text><text x="1212.0" y="276" class="er" text-anchor="middle">직원 · AI 서비스</text></g><a href="/solution/flux" class="nd"><rect x="192" y="218" width="150" height="84" rx="12" class="nb"/><image href="${img("flux")}" x="202" y="232" width="44" height="56"/><text x="254" y="256" class="nn">FLUX</text><text x="254" y="276" class="nr">업무 자동화</text></a><a href="/solution/relay" class="nd"><rect x="368" y="218" width="152" height="84" rx="12" class="nb"/><image href="${img("relay")}" x="378" y="232" width="44" height="56"/><text x="430" y="256" class="nn">RELAY</text><text x="430" y="276" class="nr">협업 연결</text></a><a href="/solution/atlas" class="nd"><rect x="192" y="420" width="150" height="84" rx="12" class="nb"/><image href="${img("atlas")}" x="202" y="434" width="44" height="56"/><text x="254" y="458" class="nn">ATLAS</text><text x="254" y="478" class="nr">지식 허브</text></a><a href="/solution/prism" class="nd"><rect x="368" y="420" width="152" height="84" rx="12" class="nb"/><image href="${img("prism")}" x="378" y="434" width="44" height="56"/><text x="430" y="458" class="nn">PRISM</text><text x="430" y="478" class="nr">분석·인사이트</text></a><a href="/solution/scout" class="nd"><rect x="728" y="150" width="164" height="84" rx="12" class="nb"/><image href="${img("scout")}" x="738" y="164" width="44" height="56"/><text x="790" y="188" class="nn">SCOUT</text><text x="790" y="208" class="nr">실시간 감시</text></a><a href="/solution/sage" class="nd"><rect x="728" y="300" width="164" height="84" rx="12" class="nb"/><image href="${img("sage")}" x="738" y="314" width="44" height="56"/><text x="790" y="338" class="nn">SAGE</text><text x="790" y="358" class="nr">의사결정 지원</text></a><a href="/solution/pilot" class="nd"><rect x="728" y="450" width="164" height="84" rx="12" class="nb"/><image href="${img("pilot")}" x="738" y="464" width="44" height="56"/><text x="790" y="488" class="nn">PILOT</text><text x="790" y="508" class="nr">자율 운영</text></a><a href="/solution/gate" class="nd"><rect x="942" y="218" width="152" height="84" rx="12" class="nb"/><image href="${img("gate")}" x="952" y="232" width="44" height="56"/><text x="1004" y="256" class="nn">GATE</text><text x="1004" y="276" class="nr">AI 접근 제어</text></a><path d="M158 260H188" class="fl" marker-end="url(#ah)"/><path d="M344 260H364" class="fl" marker-end="url(#ah)"/><path d="M522 260H550" class="fl" marker-end="url(#ah)"/><path d="M678 248C700 248 700 192 724 192" class="fl" marker-end="url(#ah)"/><path d="M678 272C700 272 700 342 724 342" class="fl" marker-end="url(#ah)"/><path d="M894 192C916 192 916 250 938 250" class="fl" marker-end="url(#ah)"/><path d="M894 342C916 342 916 270 938 270" class="fl" marker-end="url(#ah)"/><path d="M1096 260H1136" class="fl" marker-end="url(#ah)"/><path d="M444 304V416" class="sd" marker-start="url(#ah)" marker-end="url(#ah)"/><text x="452" y="366" class="sdl">분석 요청·결과</text><path d="M268 304V416" class="sd" marker-end="url(#ah)"/><text x="276" y="366" class="sdl">지식 등록</text><path d="M810 386V446" class="sd" marker-start="url(#ah)" marker-end="url(#ah)"/><text x="818" y="420" class="sdl">판단·조치</text><text x="650" y="592" class="env" text-anchor="middle">모든 구성은 고객 내부망 또는 고객 클라우드에 설치됩니다</text></svg>`;

/** 통합 아키텍처 "하나로 쓰면 달라지는 점" */
export const ARCH_WHY = [
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"k\" x=\"20\" y=\"44\" width=\"84\" height=\"62\" rx=\"12\"/><text x=\"62\" y=\"80\" class=\"tw2\" text-anchor=\"middle\">지식 허브</text><path d=\"M108 66C124 66 124 51 140 51\" class=\"ar\"/><path d=\"M134 45l7 6-7 6\" class=\"arh\"/><path d=\"M108 84C124 84 124 99 140 99\" class=\"ar\"/><path d=\"M134 93l7 6-7 6\" class=\"arh\"/><rect class=\"cd\" x=\"148\" y=\"34\" width=\"76\" height=\"34\" rx=\"9\"/><text x=\"186\" y=\"55\" class=\"tc\" text-anchor=\"middle\">SCOUT</text><rect class=\"cd\" x=\"148\" y=\"82\" width=\"76\" height=\"34\" rx=\"9\"/><text x=\"186\" y=\"103\" class=\"tc\" text-anchor=\"middle\">SAGE</text></svg>",
    "title": "한 번 쌓고 함께 씁니다",
    "text": "ATLAS에 정리한 지식을 감시와 의사결정 지원이 함께 씁니다."
  },
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"ln2\" x=\"18\" y=\"30\" width=\"64\" height=\"22\" rx=\"6\"/><rect class=\"ln2\" x=\"18\" y=\"64\" width=\"64\" height=\"22\" rx=\"6\"/><rect class=\"ln2\" x=\"18\" y=\"98\" width=\"64\" height=\"22\" rx=\"6\"/><path d=\"M86 41H108M86 75H98M86 109H108\" class=\"ar\"/><rect class=\"k\" x=\"112\" y=\"22\" width=\"18\" height=\"106\" rx=\"5\"/><text x=\"121\" y=\"142\" class=\"ts\" text-anchor=\"middle\">PRISM</text><circle cx=\"99\" cy=\"75\" r=\"9\" class=\"red\"/><path d=\"M95.5 71.5l7 7M102.5 71.5l-7 7\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M134 41H156M134 109H156\" class=\"ar\"/><path d=\"M150 35l7 6-7 6M150 103l7 6-7 6\" class=\"arh\"/><rect class=\"okb\" x=\"162\" y=\"30\" width=\"62\" height=\"22\" rx=\"11\"/><text x=\"193\" y=\"45\" class=\"tg\" text-anchor=\"middle\">게시</text><rect class=\"okb\" x=\"162\" y=\"98\" width=\"62\" height=\"22\" rx=\"11\"/><text x=\"193\" y=\"113\" class=\"tg\" text-anchor=\"middle\">게시</text></svg>",
    "title": "근거 있는 인사이트만",
    "text": "PRISM이 확인한 지표로 리포트를 만들고, ATLAS에 지식으로 남깁니다."
  },
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"cd\" x=\"14\" y=\"22\" width=\"60\" height=\"28\" rx=\"8\"/><text x=\"44\" y=\"41\" class=\"ts\" text-anchor=\"middle\">업무 앱</text><rect class=\"cd\" x=\"14\" y=\"61\" width=\"60\" height=\"28\" rx=\"8\"/><text x=\"44\" y=\"80\" class=\"ts\" text-anchor=\"middle\">업무 앱</text><rect class=\"cd\" x=\"14\" y=\"100\" width=\"60\" height=\"28\" rx=\"8\"/><text x=\"44\" y=\"119\" class=\"ts\" text-anchor=\"middle\">외부</text><path d=\"M78 36C92 36 92 66 104 66M78 75H104M78 114C92 114 92 84 104 84\" class=\"ar\"/><rect class=\"bl\" x=\"106\" y=\"48\" width=\"64\" height=\"54\" rx=\"12\"/><text x=\"138\" y=\"80\" class=\"tw2\" text-anchor=\"middle\">GATE</text><path d=\"M174 64H190M174 86H190\" class=\"ar\"/><path d=\"M185 58l7 6-7 6M185 80l7 6-7 6\" class=\"arh\"/><rect class=\"cd\" x=\"196\" y=\"52\" width=\"32\" height=\"22\" rx=\"6\"/><text x=\"212\" y=\"67\" class=\"tc2\" text-anchor=\"middle\">AI</text><rect class=\"cd\" x=\"196\" y=\"76\" width=\"32\" height=\"22\" rx=\"6\"/><text x=\"212\" y=\"91\" class=\"tc2\" text-anchor=\"middle\">AI</text></svg>",
    "title": "출입은 한 곳에서",
    "text": "AI 접근 권한과 민감정보 보호를 GATE 한 곳에서 관리합니다."
  },
  {
    "svg": "<svg viewBox=\"0 0 240 150\" class=\"sv\" aria-hidden=\"true\"><rect class=\"ln2\" x=\"70\" y=\"24\" width=\"100\" height=\"26\" rx=\"7\"/><text x=\"120\" y=\"42\" class=\"ts\" text-anchor=\"middle\">보안·접근</text><rect class=\"ln2\" x=\"52\" y=\"58\" width=\"136\" height=\"26\" rx=\"7\"/><text x=\"120\" y=\"76\" class=\"ts\" text-anchor=\"middle\">지능형 운영</text><rect class=\"bl\" x=\"34\" y=\"92\" width=\"172\" height=\"28\" rx=\"7\"/><text x=\"120\" y=\"111\" class=\"tw2\" text-anchor=\"middle\">업무·지식부터</text><path d=\"M218 116V34\" class=\"dsh\"/><path d=\"M212 40l6-7 6 7\" class=\"arh\"/></svg>",
    "title": "필요한 것부터 시작",
    "text": "묶음 단위로 도입하고 단계적으로 넓힐 수 있습니다."
  }
];
