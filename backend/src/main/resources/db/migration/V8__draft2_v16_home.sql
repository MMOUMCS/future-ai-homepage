-- =========================================================
-- V8: 시안 2 메인을 v16(실사 사진 + 한글 제목 + 절제된 모션)으로 바꾼다
-- =========================================================
-- 1) 첫 화면(hero): 한글 제목 슬라이드 3장. 슬라이드마다 사진(imageId)을 올릴 수 있다.
--    이미 올린 공통 배경 사진(imageId)은 그대로 두고, 슬라이드 링크(link)는 쓰지 않아 뺀다.
-- 2) 실적 수치(overview)·솔루션(suite)·주요 프로젝트(cases)·소식(news) 제목을 새 화면에 맞춘다.
--    숫자 값은 건드리지 않고, 설명은 처음 넣은 값(V5) 그대로일 때만 바꾼다.
-- 3) 회사 수치(figures): 제목·안내 문구를 넣고 6개까지 보인다. 아이콘(icon)은 쓰지 않아 뺀다.
--    값이 아직 V7 의 자리 값(20XX …)이면 v16 시안의 예시 값 6개로 바꾼다 (화면에 "예시 값" 안내가 보임).
-- 4) 사업영역 카드(areas)·AI 답변 체험(try)·인증·특허(cert) 섹션을 새로 넣는다. 인증 항목은 예시 값이다.
-- 사업영역 카드·제품 목록의 이름은 상단 메뉴와 같은 고정 문구라 DB 에 넣지 않는다 (components/home/v16/menu.js).

UPDATE page_section
SET content = (CASE WHEN content ? 'imageId' THEN jsonb_build_object('imageId', content -> 'imageId') ELSE '{}'::jsonb END) || '{
  "items": [
    {"label": {"ko": "AI SOLUTION SPECIALIST"}, "title": {"ko": "공공의 업무를\nAI로 바꾸는 기술 파트너", "en": "Your technology partner\nfor AI in public work"},
     "description": {"ko": "데이터 수집부터 근거 있는 AI 답변, 운영과 시스템 연계까지\n공공·기업 업무에 맞춘 AI를 직접 만들고 끝까지 운영합니다.", "en": "From data collection to grounded AI answers, operations and integration,\nwe build and run AI tailored to public and enterprise work."}},
    {"label": {"ko": "DATA MANAGEMENT"}, "title": {"ko": "믿고 쓸 수 있는 데이터,\n그 위에 세우는 AI", "en": "Data you can trust,\nAI built on top of it"},
     "description": {"ko": "흩어진 업무 데이터를 수집·정리하고 품질을 진단해\nAI가 믿고 쓸 수 있는 데이터로 만듭니다.", "en": "We collect, organize and quality-check scattered work data\nso AI can rely on it."}},
    {"label": {"ko": "TRUSTED GENERATIVE AI"}, "title": {"ko": "근거로 답하는\n안전한 생성형 AI", "en": "Safe generative AI\nthat answers with sources"},
     "description": {"ko": "망분리·온프레미스 환경에서도 업무 문서에서 근거를 찾아 답하는\nRAG와 업무 특화 LLM을 구축합니다.", "en": "Even in air-gapped and on-premises environments,\nwe build RAG and domain LLMs that answer from your documents."}}
  ]
}'::jsonb
WHERE page_key = 'home' AND section_key = 'hero';

UPDATE page_section
SET content = content || '{
  "eyebrow": {"ko": "TRACK RECORD"},
  "title": {"ko": "공공·국책기관이 선택한\nAI·데이터 전문 기업", "en": "The AI and data specialist\nchosen by public institutions"},
  "lead": {"ko": "데이터 플랫폼부터 생성형 AI까지 직접 개발한 솔루션으로 공공·국책기관의 핵심 업무 시스템을 구축하고 운영합니다.", "en": "With solutions we built ourselves, from data platforms to generative AI, we build and operate core systems for public institutions."}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'overview';

UPDATE page_section SET content = jsonb_set(content, '{items,0,label}', '{"ko": "공공기관 AI 서비스 최장 연속 수행", "en": "Longest continuous engagement (public AI)"}'::jsonb)
WHERE page_key = 'home' AND section_key = 'overview' AND content #>> '{items,0,label,ko}' = '최장 연속 수행';
UPDATE page_section SET content = jsonb_set(content, '{items,1,label}', '{"ko": "공공 빅데이터 플랫폼 연속 운영", "en": "Consecutive years (big data platform)"}'::jsonb)
WHERE page_key = 'home' AND section_key = 'overview' AND content #>> '{items,1,label,ko}' = '연속 운영 사례';
UPDATE page_section SET content = jsonb_set(content, '{items,2,unit}', '{"ko": "개+", "en": "+"}'::jsonb)
WHERE page_key = 'home' AND section_key = 'overview' AND content #>> '{items,2,unit,ko}' = '개';

UPDATE page_section
SET content = content || '{
  "eyebrow": {"ko": "PRODUCT"},
  "title": {"ko": "데이터부터 서비스까지,\n하나로 쌓인 FUTURE AI SUITE", "en": "From data to service,\nFUTURE AI SUITE stacked as one"},
  "lead": {"ko": "아래층의 데이터 수집·정리·품질 진단 위에 근거 검색과 업무 특화 LLM, 운영과 연계가 차례로 올라갑니다.", "en": "On top of data collection, cataloging and quality checks sit grounded retrieval, domain LLMs, operations and integration."}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'suite';

UPDATE page_section
SET content = content || '{
  "eyebrow": {"ko": "REFERENCE"},
  "title": {"ko": "주요 프로젝트", "en": "Key projects"},
  "lead": {"ko": "한 번 맡은 시스템은 끝까지 운영합니다.\n공공·국책기관과 오래 함께한 대표 사업입니다.", "en": "We run the systems we build to the end.\nFlagship projects with long-standing public clients."}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'cases';

UPDATE page_section
SET content = content || '{
  "eyebrow": {"ko": "PR CENTER"},
  "title": {"ko": "퓨처AI 소식", "en": "FUTURE AI News"},
  "lead": {"ko": "언론과 현장에서 전하는 이야기", "en": "Stories from the press and the field"}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'news';

-- 회사 수치: 아이콘을 빼고 제목·안내 문구를 넣는다
UPDATE page_section
SET content = (CASE WHEN jsonb_typeof(content -> 'items') = 'array' AND jsonb_array_length(content -> 'items') > 0
        THEN (content - 'items') || jsonb_build_object('items',
            (SELECT jsonb_agg(item - 'icon' ORDER BY n) FROM jsonb_array_elements(content -> 'items') WITH ORDINALITY AS t(item, n)))
        ELSE content END) || '{
  "eyebrow": {"ko": "FUTURE AI IN NUMBERS"},
  "title": {"ko": "퓨처AI는\n고객과 함께 꾸준히\n성장하고 있습니다", "en": "FUTURE AI keeps\ngrowing together\nwith our clients"},
  "lead": {"ko": "한 번 맡은 시스템은 끝까지 운영합니다.\n구축 이후의 운영과 고도화까지 책임지는 파트너입니다.", "en": "We run the systems we build to the end,\nresponsible for operation and improvement after launch."}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'figures';

UPDATE page_section
SET content = content || '{
  "note": {"ko": "수치는 예시 값입니다.", "en": "Figures are sample values."},
  "items": [
    {"value": "2016", "unit": {"ko": "년"}, "label": {"ko": "설립", "en": "Founded"}},
    {"value": "120", "unit": {"ko": "억원", "en": "×100M KRW"}, "label": {"ko": "매출", "en": "Revenue"}},
    {"value": "150", "unit": {"ko": "곳+", "en": "+"}, "label": {"ko": "고객사", "en": "Clients"}},
    {"value": "80", "unit": {"ko": "명"}, "label": {"ko": "임직원", "en": "Employees"}},
    {"value": "300", "unit": {"ko": "건+", "en": "+"}, "label": {"ko": "누적 프로젝트", "en": "Projects delivered"}},
    {"value": "12", "unit": {"ko": "건"}, "label": {"ko": "특허·인증", "en": "Patents & certifications"}}
  ]
}'::jsonb
WHERE page_key = 'home' AND section_key = 'figures' AND content #>> '{items,0,value}' = '20XX';

INSERT INTO page_section (page_key, section_key, content, is_visible)
SELECT 'home', 'areas', '{
  "eyebrow": {"ko": "BUSINESS"},
  "title": {"ko": "사업영역", "en": "Business"},
  "lead": {"ko": "데이터를 모으는 일부터 AI 서비스 운영까지,\n공공·기업의 디지털 전환 전 과정을 함께합니다.", "en": "From gathering data to running AI services,\nwe support every step of digital transformation."},
  "items": []
}'::jsonb, TRUE
WHERE NOT EXISTS (SELECT 1 FROM page_section WHERE page_key = 'home' AND section_key = 'areas');

INSERT INTO page_section (page_key, section_key, content, is_visible)
SELECT 'home', 'try', '{
  "eyebrow": {"ko": "LIVE DEMO"},
  "title": {"ko": "8개 솔루션이 함께 일하는 과정,\n직접 확인해 보세요", "en": "See eight solutions\nwork together"},
  "lead": {"ko": "궁금한 것을 그대로 입력하면 질문의 종류를 스스로 판단하고, FLUX부터 GATE까지 차례로 처리해 근거가 붙은 답변을 돌려줍니다.", "en": "Type a question as it is. The demo works out what kind of question it is, runs FLUX through GATE and returns an answer with sources."}
}'::jsonb, TRUE
WHERE NOT EXISTS (SELECT 1 FROM page_section WHERE page_key = 'home' AND section_key = 'try');

INSERT INTO page_section (page_key, section_key, content, is_visible)
SELECT 'home', 'cert', '{
  "eyebrow": {"ko": "CERTIFICATION"},
  "title": {"ko": "검증된 기술력", "en": "Proven technology"},
  "lead": {"ko": "인증·특허 항목은 예시입니다. 실제 보유 내역으로 교체해 주세요.", "en": "Sample items. Replace them with actual certifications."},
  "items": [
    {"title": {"ko": "GS인증"}, "sub": {"ko": "1등급"}},
    {"title": {"ko": "조달청"}, "sub": {"ko": "혁신제품"}},
    {"title": {"ko": "벤처기업"}, "sub": {"ko": "인증"}},
    {"title": {"ko": "기업부설"}, "sub": {"ko": "연구소"}},
    {"title": {"ko": "ISO"}, "sub": {"ko": "9001"}},
    {"title": {"ko": "ISO"}, "sub": {"ko": "27001"}},
    {"title": {"ko": "이노비즈"}, "sub": {"ko": "인증"}},
    {"title": {"ko": "특허"}, "sub": {"ko": "00건"}}
  ]
}'::jsonb, TRUE
WHERE NOT EXISTS (SELECT 1 FROM page_section WHERE page_key = 'home' AND section_key = 'cert');
