-- =========================================================
-- V7: 시안 2 메인을 v8(국내 SI·솔루션 기업형)으로 바꾼다
-- =========================================================
-- 1) 첫 화면(hero): 회전 단어·예시 문구 대신 슬라이드 3장. 이미 올린 배경 이미지(imageId)는 그대로 둔다.
-- 2) 실적 숫자 상자(overview)·제품(suite)·레퍼런스(cases) 제목을 새 화면에 맞춘다. 숫자 값은 건드리지 않는다.
-- 3) 회사 수치(figures)·홍보센터(news)·고객사 격자(clients) 섹션을 새로 넣는다.
--    회사 수치는 실제 값이 정해지지 않아 "(예시)" 자리 값으로 넣는다. 관리자 화면에서 바꾼다.

UPDATE page_section
SET content = (CASE WHEN content ? 'imageId' THEN jsonb_build_object('imageId', content -> 'imageId') ELSE '{}'::jsonb END) || '{
  "items": [
    {"label": {"ko": "FUTURE AI SUITE"}, "title": {"ko": "AI Solution\nSpecialist"},
     "description": {"ko": "데이터 수집부터 근거 있는 AI 답변, 운영과 시스템 연계까지\n공공·기업 업무에 맞춘 AI를 직접 만들고 운영합니다.", "en": "From data collection to grounded AI answers, operations and integration,\nwe build and run AI tailored to public and enterprise work."},
     "link": "/solution/suite"},
    {"label": {"ko": "DATA PLATFORM"}, "title": {"ko": "Data\nManagement"},
     "description": {"ko": "흩어진 업무 데이터를 수집·정리하고 품질을 진단해\nAI가 믿고 쓸 수 있는 데이터로 만듭니다.", "en": "We collect, organize and quality-check scattered work data\nso AI can rely on it."},
     "link": "/business/data"},
    {"label": {"ko": "GENERATIVE AI"}, "title": {"ko": "Trusted\nGenerative AI"},
     "description": {"ko": "업무 문서에서 근거를 찾아 답하는 RAG와 업무 특화 LLM,\n배포·운영 관리까지 한 번에 제공합니다.", "en": "Grounded RAG on your documents, domain LLMs,\nand deployment and operations in one place."},
     "link": "/business/genai"}
  ]
}'::jsonb
WHERE page_key = 'home' AND section_key = 'hero';

UPDATE page_section
SET content = content || '{
  "eyebrow": {"ko": "AI · DATA TECHNOLOGY LEADER"},
  "title": {"ko": "퓨처AI는 데이터 플랫폼부터 생성형 AI까지 직접 개발한 솔루션으로", "en": "With solutions we built ourselves, from data platforms to generative AI,"},
  "lead": {"ko": "공공·국책기관의 핵심 업무 시스템을 구축하고 운영합니다.", "en": "we build and operate core systems for public institutions."}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'overview';

UPDATE page_section
SET content = content || '{
  "eyebrow": {"ko": "PRODUCT"},
  "title": {"ko": "여덟 개 솔루션이 하나의 흐름으로", "en": "Eight solutions, one flow"},
  "lead": {"ko": "수집·정리·품질 진단부터 근거 검색, 업무 특화 LLM, 운영과 연계까지\n필요한 단계만 골라 도입할 수 있습니다.", "en": "From collection and quality checks to grounded search, domain LLMs, operations and integration,\nadopt only the steps you need."}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'suite';

UPDATE page_section
SET content = content || '{
  "eyebrow": {"ko": "REFERENCE"},
  "title": {"ko": "주요 수행 프로젝트", "en": "Key projects"},
  "lead": {"ko": "공공·국책기관과 함께 수행한 주요 프로젝트입니다.", "en": "Key projects delivered with public institutions."}
}'::jsonb
WHERE page_key = 'home' AND section_key = 'cases';

INSERT INTO page_section (page_key, section_key, content, is_visible)
SELECT 'home', 'figures', '{
  "eyebrow": {"ko": "FUTURE AI in Numbers"},
  "lead": {"ko": "신뢰를 바탕으로 고객과 함께 성장하고 있습니다.", "en": "Growing together with our clients, built on trust."},
  "items": [
    {"value": "20XX", "unit": {"ko": "년"}, "label": {"ko": "설립 (예시 값)", "en": "Founded (sample)"}, "icon": "building"},
    {"value": "000", "unit": {"ko": "억원", "en": "B KRW"}, "label": {"ko": "매출 (예시 값)", "en": "Revenue (sample)"}, "icon": "chart"},
    {"value": "00", "unit": {"ko": "곳+", "en": "+"}, "label": {"ko": "고객사 (예시 값)", "en": "Clients (sample)"}, "icon": "handshake"},
    {"value": "00", "unit": {"ko": "명"}, "label": {"ko": "임직원 (예시 값)", "en": "Employees (sample)"}, "icon": "people"}
  ]
}'::jsonb, TRUE
WHERE NOT EXISTS (SELECT 1 FROM page_section WHERE page_key = 'home' AND section_key = 'figures');

INSERT INTO page_section (page_key, section_key, content, is_visible)
SELECT 'home', 'news', '{
  "eyebrow": {"ko": "PR CENTER"},
  "title": {"ko": "퓨처AI 소식", "en": "FUTURE AI News"},
  "lead": {"ko": "고객과 가장 가까운 곳에서\n업무 혁신을 함께 만들어 갑니다.", "en": "Closest to our clients,\nbuilding change together."}
}'::jsonb, TRUE
WHERE NOT EXISTS (SELECT 1 FROM page_section WHERE page_key = 'home' AND section_key = 'news');

INSERT INTO page_section (page_key, section_key, content, is_visible)
SELECT 'home', 'clients', '{
  "eyebrow": {"ko": "CLIENT & PARTNER"},
  "lead": {"ko": "공공·국책기관과의 협업을 통해\n신뢰할 수 있는 AI 서비스를 만들어 가고 있습니다.", "en": "Through work with public institutions,\nwe build AI services people can trust."}
}'::jsonb, TRUE
WHERE NOT EXISTS (SELECT 1 FROM page_section WHERE page_key = 'home' AND section_key = 'clients');
