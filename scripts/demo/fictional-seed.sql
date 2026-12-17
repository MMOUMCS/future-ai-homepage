-- [디자인 데모 전용] 가상 회사 FUTURE AI 의 예시 콘텐츠 (연혁, 구축사례, 메인 구축사례 카드, 공지).
-- 모든 기관명·지역명·수치는 지어낸 값이다 (가온시·하람도·미르시 등은 실제 지명이 아니다).
-- 운영 DB 에는 넣지 않는다. 로컬 백엔드 DB 에 넣은 뒤 snapshot-public-api.mjs 로 데모 데이터를 다시 저장한다.
--   PGPASSWORD=futureai psql -h localhost -U futureai futureai -f scripts/demo/fictional-seed.sql
BEGIN;

-- 1) 연혁 ---------------------------------------------------------------
DELETE FROM company_history;
INSERT INTO company_history (year, title_ko, title_en, items, sort_order) VALUES
(2016, '회사 설립', 'Company Founded', '[{"ko":"(주)퓨처에이아이 설립","en":"FUTURE AI founded"},{"ko":"공공 데이터 분석 컨설팅 사업 개시","en":"Launched public data analytics consulting"}]', 1),
(2017, '데이터 사업 시작', 'Data Business Launch', '[{"ko":"가온시 공공데이터 개방 플랫폼 구축","en":"Built Gaon City open data platform"},{"ko":"벤처기업 인증","en":"Certified as a venture company"}]', 2),
(2018, '연구소 설립', 'R&D Center', '[{"ko":"AI·빅데이터 기업부설연구소 설립","en":"Opened corporate AI & Big Data R&D center"},{"ko":"데이터 품질 진단 특허 2건 등록","en":"Registered 2 patents on data quality diagnostics"}]', 3),
(2019, '첫 AI 사업', 'First AI Project', '[{"ko":"하람도 민원 분류 AI 시범사업 수행","en":"Delivered Haram Province complaint classification AI pilot"},{"ko":"직원 30명 돌파","en":"Exceeded 30 employees"}]', 4),
(2020, '제품 출시', 'Product Launch', '[{"ko":"업무 자동화 솔루션 FLUX 1.0 출시","en":"Released FLUX 1.0 workflow automation solution"},{"ko":"GS인증 1등급 획득","en":"Obtained GS certification (Grade 1)"}]', 5),
(2021, '플랫폼 확장', 'Platform Expansion', '[{"ko":"ATLAS·PRISM 출시로 지식·분석 제품군 구성","en":"Completed knowledge & analytics suite with ATLAS and PRISM"},{"ko":"미르시 교통 빅데이터 플랫폼 구축","en":"Built Mir City traffic big data platform"}]', 6),
(2022, '성장', 'Growth', '[{"ko":"매출 50억 원 달성","en":"Reached KRW 5 billion in revenue"},{"ko":"한결데이터진흥원 AI 학습데이터 구축 사업 수주","en":"Won Hangyeol Data Agency AI training data project"}]', 7),
(2023, '생성형 AI', 'Generative AI', '[{"ko":"실시간 모니터링 SCOUT 출시","en":"Released SCOUT real-time monitoring"},{"ko":"다온시 생성형 AI 민원 상담 실증","en":"Generative AI civil service PoC for Daon City"},{"ko":"AI 혁신 기업 장관 표창","en":"Ministerial award for AI innovation"}]', 8),
(2024, 'LLM 제품군', 'LLM Suite', '[{"ko":"의사결정 지원 SAGE, 자율 운영 PILOT 출시","en":"Released SAGE decision support and PILOT autonomous operations"},{"ko":"누리보건정보원 의료 문서 AI 구축","en":"Built medical document AI for Nuri Health Information Institute"}]', 9),
(2025, '통합 브랜드', 'Unified Brand', '[{"ko":"8개 제품을 FUTURE AI SUITE로 통합","en":"Unified 8 products as FUTURE AI SUITE"},{"ko":"매출 120억 원, 직원 80명","en":"KRW 12 billion revenue, 80 employees"}]', 10),
(2026, '공공 AX 확산', 'Public AX Expansion', '[{"ko":"누적 수행 프로젝트 300건 돌파","en":"Surpassed 300 completed projects"},{"ko":"하람도 전 부서 생성형 AI 업무 도입","en":"Rolled out generative AI across Haram Province offices"},{"ko":"특허·인증 12건 보유","en":"Holding 12 patents and certifications"}]', 11);

-- 2) 구축사례 (사업실적) -----------------------------------------------
DELETE FROM project_case;
INSERT INTO project_case (category_code, year, client_ko, client_en, title_ko, title_en, summary_ko, summary_en, description_ko, description_en, period_ko, period_en, field_ko, field_en, is_major, sort_order) VALUES
('genai', 2026, '하람도청', 'Haram Provincial Government', '전 부서 생성형 AI 업무 지원 시스템 구축', 'Generative AI work assistant for all departments', '규정·지침 문서 기반 질의응답과 보고서 초안 작성 지원', 'Q&A on regulations and report drafting', '도청 내부 규정 4만 건을 근거로 답하는 업무 도우미를 구축하고, 부서별 보고서 초안 작성 기능을 제공했습니다.', 'Built an assistant grounded in 40,000 internal regulations with report drafting for each department.', '2025.09 ~ 2026.06', 'Sep 2025 – Jun 2026', '행정 업무', 'Public administration', TRUE, 1),
('genai', 2025, '누리보건정보원', 'Nuri Health Information Institute', '의료 심사 문서 검색 AI 구축', 'Medical review document search AI', '심사 기준 문서 근거 검색과 요약', 'Grounded search and summaries of review criteria', '심사 기준과 판례성 문서를 근거로 찾아 요약하는 검색 서비스를 구축해 심사 담당자의 검토 시간을 줄였습니다.', 'Built a grounded search service that cut reviewers'' research time.', '2025.03 ~ 2025.12', 'Mar – Dec 2025', '보건·의료', 'Healthcare', TRUE, 2),
('genai', 2024, '다온시청', 'Daon City Hall', '생성형 AI 민원 상담 서비스', 'Generative AI civil complaint assistant', '민원 답변 초안 자동 작성과 상담 이력 분석', 'Draft replies and analyze consultation history', '민원 유형을 분류하고 관련 법령을 근거로 답변 초안을 만들어 담당자가 검토 후 발송하도록 했습니다.', 'Classified complaints and drafted law-grounded replies for staff review.', '2024.04 ~ 2024.12', 'Apr – Dec 2024', '민원 행정', 'Civil service', FALSE, 3),
('genai', 2023, '라온교통공사', 'Raon Transit Corporation', '사내 지식 검색 챗봇 실증', 'Internal knowledge chatbot PoC', '정비 매뉴얼 기반 질의응답 실증', 'Q&A PoC on maintenance manuals', '', '', '2023.06 ~ 2023.11', 'Jun – Nov 2023', '교통', 'Transportation', FALSE, 4),
('aidata', 2026, '한결데이터진흥원', 'Hangyeol Data Promotion Agency', '공공 문서 AI 학습데이터 구축', 'Public document AI training dataset', '문서 50만 건 수집·정제·라벨링 및 품질 검수', 'Collected, cleaned and labeled 500k documents', '공공 문서 50만 건을 수집하고 정제·가공해 학습데이터셋으로 납품했으며, 품질 검사 통과율 99.2%를 달성했습니다.', 'Delivered a 500k-document dataset with a 99.2% quality pass rate.', '2026.02 ~ 2026.11', 'Feb – Nov 2026', 'AI 데이터', 'AI data', TRUE, 5),
('aidata', 2025, '미르시청', 'Mir City Hall', '교통 빅데이터 플랫폼 고도화', 'Traffic big data platform upgrade', '실시간 교통 데이터 수집·분석 체계 고도화', 'Upgraded real-time traffic data pipeline', '교차로 1,200곳의 실시간 신호·통행 데이터를 수집해 혼잡 예측 대시보드를 제공했습니다.', 'Collected live data from 1,200 intersections for congestion forecasting.', '2025.01 ~ 2025.10', 'Jan – Oct 2025', '교통', 'Transportation', TRUE, 6),
('aidata', 2023, '온새미환경연구원', 'Onsaemi Environmental Research Institute', '대기질 센서 데이터 품질 진단', 'Air quality sensor data quality audit', '센서 데이터 이상치 탐지와 품질 지표 관리', 'Outlier detection and quality metrics', '', '', '2023.03 ~ 2023.09', 'Mar – Sep 2023', '환경', 'Environment', FALSE, 7),
('aidata', 2021, '미르시청', 'Mir City Hall', '교통 빅데이터 플랫폼 구축', 'Traffic big data platform', '교통 데이터 통합 수집·적재 플랫폼 구축', 'Integrated traffic data platform', '', '', '2021.02 ~ 2021.12', 'Feb – Dec 2021', '교통', 'Transportation', FALSE, 8),
('si', 2026, '나래복지재단', 'Narae Welfare Foundation', '복지 서비스 통합 관리 시스템 구축', 'Integrated welfare service management system', '대상자 관리·지원 이력 통합과 운영', 'Unified beneficiary and support records', '흩어져 있던 5개 복지 시스템을 하나로 합치고 대상자별 지원 이력을 한 화면에서 보도록 했습니다.', 'Merged five welfare systems into one beneficiary view.', '2025.07 ~ 2026.08', 'Jul 2025 – Aug 2026', '사회복지', 'Social welfare', TRUE, 9),
('si', 2024, '가온시청', 'Gaon City Hall', '스마트도시 통합 플랫폼 운영·유지관리', 'Smart city platform operation & maintenance', '도시 데이터 플랫폼 3개년 운영', '3-year platform operation', '', '', '2022.01 ~ 2024.12 (36개월)', 'Jan 2022 – Dec 2024 (36 months)', '스마트도시', 'Smart city', FALSE, 10),
('si', 2022, '윤슬문화재단', 'Yunseul Cultural Foundation', '디지털 아카이브 시스템 구축', 'Digital archive system', '소장품 12만 점 디지털 아카이브와 검색 서비스', 'Archive and search for 120k items', '', '', '2022.03 ~ 2022.12', 'Mar – Dec 2022', '문화', 'Culture', FALSE, 11),
('si', 2017, '가온시청', 'Gaon City Hall', '공공데이터 개방 플랫폼 구축', 'Open data platform', '시 보유 데이터 개방 포털 구축', 'Open data portal for city datasets', '', '', '2017.04 ~ 2017.12', 'Apr – Dec 2017', '공공데이터', 'Open data', FALSE, 12),
('ax', 2026, '새솔군청', 'Saesol County Office', 'AI 전환(AX) 중장기 전략 수립', 'AI transformation (AX) master plan', '업무 진단과 AI 도입 우선순위·로드맵 수립', 'Process assessment and AI roadmap', '군청 42개 업무를 진단해 AI 도입 효과가 큰 과제 12개를 고르고 3개년 실행 계획을 세웠습니다.', 'Assessed 42 processes, selected 12 AI initiatives and a 3-year plan.', '2026.01 ~ 2026.06', 'Jan – Jun 2026', '정보화 전략', 'IT strategy', TRUE, 13),
('ax', 2024, '별솔기상정보센터', 'Byeolsol Weather Information Center', '기상 데이터 활용 정보화전략계획(ISP)', 'Weather data ISP', '기상 데이터 플랫폼 중심 정보화 로드맵', 'Roadmap centered on a weather data platform', '', '', '2024.05 ~ 2024.10', 'May – Oct 2024', '기상', 'Meteorology', FALSE, 14),
('ax', 2022, '하람도청', 'Haram Provincial Government', '데이터 기반 행정 혁신 컨설팅', 'Data-driven administration consulting', '부서별 데이터 활용 수준 진단과 개선안', 'Data maturity assessment and plan', '', '', '2022.06 ~ 2022.11', 'Jun – Nov 2022', '업무혁신', 'Process innovation', FALSE, 15),
('ax', 2019, '하람도청', 'Haram Provincial Government', '민원 분류 AI 시범사업', 'Complaint classification AI pilot', '민원 자동 분류 모델 실증과 확산 방안', 'Pilot and rollout plan', '', '', '2019.05 ~ 2019.12', 'May – Dec 2019', '민원 행정', 'Civil service', FALSE, 16);

-- 구축사례에 쓰인 제품 (제품 주소 이름 → id)
INSERT INTO project_case_solution (project_case_id, solution_id, sort_order)
SELECT pc.id, s.id, x.ord
FROM (VALUES
  ('전 부서 생성형 AI 업무 지원 시스템 구축', 'scout', 1), ('전 부서 생성형 AI 업무 지원 시스템 구축', 'sage', 2), ('전 부서 생성형 AI 업무 지원 시스템 구축', 'pilot', 3),
  ('의료 심사 문서 검색 AI 구축', 'scout', 1), ('의료 심사 문서 검색 AI 구축', 'sage', 2),
  ('생성형 AI 민원 상담 서비스', 'sage', 1), ('생성형 AI 민원 상담 서비스', 'gate', 2),
  ('사내 지식 검색 챗봇 실증', 'scout', 1),
  ('공공 문서 AI 학습데이터 구축', 'flux', 1), ('공공 문서 AI 학습데이터 구축', 'prism', 2),
  ('교통 빅데이터 플랫폼 고도화', 'flux', 1), ('교통 빅데이터 플랫폼 고도화', 'relay', 2), ('교통 빅데이터 플랫폼 고도화', 'atlas', 3),
  ('대기질 센서 데이터 품질 진단', 'prism', 1),
  ('교통 빅데이터 플랫폼 구축', 'flux', 1), ('교통 빅데이터 플랫폼 구축', 'relay', 2),
  ('복지 서비스 통합 관리 시스템 구축', 'gate', 1), ('복지 서비스 통합 관리 시스템 구축', 'atlas', 2),
  ('스마트도시 통합 플랫폼 운영·유지관리', 'relay', 1), ('스마트도시 통합 플랫폼 운영·유지관리', 'gate', 2),
  ('AI 전환(AX) 중장기 전략 수립', 'sage', 1)
) AS x(title, slug, ord)
JOIN project_case pc ON pc.title_ko = x.title
JOIN solution s ON s.slug = x.slug;

-- 3) 메인 구축사례 카드: 기관 구분(사진 연결에 쓰임)은 그대로 두고 비어 있던 기간·진행 막대를 채운다
UPDATE home_case SET period_ko = v.p, period_en = v.pe, progress = v.pr
FROM (VALUES
  ('치안 기관', '24개월 연속', '24 consecutive months', 55),
  ('사법기관', '48개월 연속', '48 consecutive months', 100),
  ('세무 행정기관', '36개월 연속', '36 consecutive months', 80),
  ('입법 지원기관', '30개월 연속', '30 consecutive months', 68),
  ('지역 교육청', '18개월 연속', '18 consecutive months', 42),
  ('환경 공공기관', '12개월', '12 months', 30),
  ('국방 데이터센터', '20개월 연속', '20 consecutive months', 46),
  ('보건의료 심사기관', '26개월 연속', '26 consecutive months', 60),
  ('도시 방재센터', '14개월', '14 months', 34),
  ('연금 공단', '22개월 연속', '22 consecutive months', 50)
) AS v(c, p, pe, pr)
WHERE home_case.client_ko = v.c;

-- 4) 공지 ---------------------------------------------------------------
DELETE FROM notice;
INSERT INTO notice (title_ko, body_html_ko, is_pinned, published_at, view_count) VALUES
('[데모] 홈페이지 디자인 데모 사이트 안내', '<p>이 사이트는 디자인 확인용 데모입니다. 회사명, 연혁, 사업실적, 기관명은 모두 지어낸 예시이며, 문의 접수와 관리자 기능은 동작하지 않습니다.</p>', TRUE, '2026-12-01T01:00:00Z', 128),
('누적 수행 프로젝트 300건 달성', '<p>FUTURE AI가 누적 수행 프로젝트 300건을 달성했습니다. 함께해 주신 고객 기관에 감사드립니다.</p>', FALSE, '2026-11-20T01:00:00Z', 96),
('하람도 전 부서 생성형 AI 업무 지원 시스템 개통', '<p>하람도청 전 부서에서 생성형 AI 업무 지원 시스템을 쓰기 시작했습니다.</p><ul><li>규정·지침 근거 질의응답</li><li>보고서 초안 작성</li></ul>', FALSE, '2026-10-30T01:00:00Z', 77),
('FUTURE AI SUITE 2026 신규 기능 설명회 개최', '<p>FUTURE AI SUITE 신규 기능 설명회를 엽니다.</p><ul><li>일시: 2026년 11월 12일 14:00</li><li>장소: 온라인</li></ul>', FALSE, '2026-10-15T01:00:00Z', 64),
('공공 문서 AI 학습데이터 구축 사업 수주', '<p>한결데이터진흥원의 공공 문서 AI 학습데이터 구축 사업을 수주했습니다.</p>', FALSE, '2026-02-10T01:00:00Z', 58),
('새솔군 AI 전환(AX) 전략 수립 착수', '<p>새솔군청과 AI 전환 중장기 전략 수립 사업을 시작합니다.</p>', FALSE, '2026-01-12T01:00:00Z', 41),
('개인정보 처리방침 개정 안내', '<p>개인정보 처리방침이 개정되었습니다. 시행일: 2026년 1월 1일</p>', FALSE, '2025-12-20T01:00:00Z', 33),
('FUTURE AI SUITE 통합 브랜드 출시', '<p>8개 제품을 FUTURE AI SUITE 하나의 브랜드로 묶었습니다.</p>', FALSE, '2025-09-01T01:00:00Z', 120),
('2025 하반기 경력 채용 안내', '<p>AI 엔지니어, 데이터 엔지니어, 프로젝트 관리자를 채용합니다.</p>', FALSE, '2025-07-15T01:00:00Z', 210),
('추석 연휴 고객지원 운영 안내', '<p>연휴 기간에는 긴급 장애만 접수합니다.</p>', FALSE, '2025-09-25T01:00:00Z', 27),
('누리보건정보원 의료 문서 AI 구축 완료', '<p>누리보건정보원 의료 심사 문서 검색 AI 구축을 마쳤습니다.</p>', FALSE, '2025-12-28T01:00:00Z', 45),
('SAGE·PILOT 정식 출시', '<p>업무 특화 LLM SAGE와 LLM 운영 관리 PILOT을 정식 출시했습니다.</p>', FALSE, '2024-06-03T01:00:00Z', 88);

-- 5) 회사 개요 빈 칸과 연혁 제목 ------------------------------------------
UPDATE page_section SET content = jsonb_set(content, '{items}', '[
  {"label":{"ko":"회사명","en":"Company"},"value":{"ko":"(주)퓨처에이아이","en":"FUTURE AI Co., Ltd."}},
  {"label":{"ko":"설립일","en":"Founded"},"value":{"ko":"2016.03.14","en":"2016.03.14"}},
  {"label":{"ko":"대표이사","en":"CEO"},"value":{"ko":"홍길동","en":"Gildong Hong"}},
  {"label":{"ko":"인력현황","en":"Employees"},"value":{"ko":"80명","en":"80"}}
]'::jsonb)
WHERE page_key = 'company' AND section_key = 'about';

UPDATE page_section SET content = content
  || '{"title":{"ko":"연혁 — 2016년부터 지금까지","en":"Our History — Since 2016"}}'::jsonb
  || '{"lead":{"ko":"2016년 공공 데이터 컨설팅으로 시작해 데이터 플랫폼과 생성형 AI까지, 10년간 공공 AX 한 길을 걸어왔습니다.","en":"From public data consulting in 2016 to data platforms and generative AI, a decade focused on public-sector AX."}}'::jsonb
WHERE page_key = 'company' AND section_key = 'history';

-- 6) 푸터 회사 정보 (전화번호는 실제 번호와 겹치지 않도록 0 으로 둔다)
UPDATE site_setting SET
  ceo_name_en = 'Gildong Hong',
  business_reg_no = '123-45-67890',
  address_ko = '가온시 미래로 123, 퓨처타워 7층 (가상 주소)',
  address_en = '7F Future Tower, 123 Mirae-ro, Gaon City (fictional)';

COMMIT;
