-- =========================================================
-- V6: 시안 2 메인 화면 문구
-- =========================================================
-- 1) 첫 화면(hero)을 AI 입력 히어로 문구로 바꾼다. 이미 올린 배경 이미지(imageId)는 그대로 둔다. 버튼(cta)은 쓰지 않아 뺀다.
-- 2) 회사 숫자 소개(overview)에 그래프 제목을 더한다.
-- 3) 검은 배경 구간(showcase)을 새로 넣는다. 흐르는 카드(slides)는 비워 두며, 비어 있으면 화면이 기존 데이터(구축사례·솔루션·수행 절차)로 채운다.

UPDATE page_section
SET content = (content - 'cta' - 'eyebrow' - 'title' - 'lead') || '{
  "eyebrow": {"ko": "FUTURE AI SUITE"},
  "title": {"ko": "업무 AI의 모든 과정,", "en": "Every step of work AI,"},
  "titleTail": {"ko": "까지 한 번에", "en": "all in one"},
  "lead": {"ko": "AI로 바꾸고 싶은 업무를 적어 보세요.\nFuture AI Suite의 여덟 솔루션이 어떤 순서로 일하는지 보여 드립니다.", "en": "Tell us the work you want to change with AI.\nSee how the eight Future AI Suite solutions work through it, step by step."},
  "items": [
    {"title": {"ko": "데이터 수집", "en": "Data collection"}, "label": {"ko": "FLUX"}},
    {"title": {"ko": "카탈로그 정리", "en": "Cataloging"}, "label": {"ko": "ATLAS"}},
    {"title": {"ko": "품질 진단", "en": "Quality checks"}, "label": {"ko": "PRISM"}},
    {"title": {"ko": "파이프라인 적재", "en": "Pipelines"}, "label": {"ko": "RELAY"}},
    {"title": {"ko": "근거 검색", "en": "Grounded search"}, "label": {"ko": "SCOUT"}},
    {"title": {"ko": "답변 생성", "en": "Answers"}, "label": {"ko": "SAGE"}},
    {"title": {"ko": "모델 운영", "en": "Model ops"}, "label": {"ko": "PILOT"}},
    {"title": {"ko": "시스템 연계", "en": "System links"}, "label": {"ko": "GATE"}}
  ],
  "examples": [
    {"ko": "민원 처리 지침에서 답변 근거를 찾아 주세요"},
    {"ko": "지점별 매출·재고 데이터를 하나로 정리하고 싶어요"},
    {"ko": "사내 문서 기반 AI 상담 서비스를 새로 구축하려면?"},
    {"ko": "거래처 계약서에서 위약금 조항만 뽑아 줘"},
    {"ko": "부서마다 다른 실적 지표를 한 기준으로 맞추고 싶어요"},
    {"ko": "규정 문서로 직원 질문에 답하는 AI를 만들고 싶어요"}
  ]
}'::jsonb
WHERE page_key = 'home' AND section_key = 'hero';

UPDATE page_section
SET content = content || '{"chartTitle": {"ko": "연도별 수행 프로젝트", "en": "Projects by year"}}'::jsonb
WHERE page_key = 'home' AND section_key = 'overview' AND NOT content ? 'chartTitle';

INSERT INTO page_section (page_key, section_key, content, is_visible)
SELECT 'home', 'showcase', '{
  "eyebrow": {"ko": "How We Work"},
  "title": {"ko": "데이터에서 운영까지,\n퓨처AI가 결과를 만드는 방식", "en": "From data to operations,\nhow FUTURE AI delivers results"},
  "items": [
    {"label": {"ko": "Proof"}, "slides": [], "title": {"ko": "실제 프로젝트로\n증명하는 기술력", "en": "Technology proven\nby real projects"},
     "description": {"ko": "공공·국책기관의 실제 과제를 수행하며 쌓은 결과로 이야기합니다.", "en": "We let results from real public-sector projects speak."}},
    {"label": {"ko": "Suite"}, "slides": [], "title": {"ko": "수집부터 답변까지,\n여덟 솔루션이 한 흐름으로", "en": "From collection to answers,\neight solutions in one flow"},
     "description": {"ko": "데이터 수집·정리·품질 진단부터 근거 검색, 답변, 운영, 연계까지 필요한 단계만 골라 붙입니다.", "en": "Pick only the steps you need, from collection and quality checks to grounded answers, operations and integration."}},
    {"label": {"ko": "Operate"}, "slides": [], "title": {"ko": "구축에서 끝나지 않고,\n운영까지 책임집니다", "en": "Beyond the build,\nwe run it with you"},
     "description": {"ko": "설계·구축·운영·고도화를 하나의 책임 체계로 이어 갑니다.", "en": "Design, build, operation and advancement under one accountable team."}}
  ]
}'::jsonb, TRUE
WHERE NOT EXISTS (SELECT 1 FROM page_section WHERE page_key = 'home' AND section_key = 'showcase');
