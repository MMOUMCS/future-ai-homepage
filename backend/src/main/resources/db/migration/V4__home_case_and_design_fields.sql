-- =========================================================
-- V4: 메인 화면 구축사례 카드를 구축사례 화면과 분리, 디자인용 값 추가
-- =========================================================
-- 메인의 '대표 프로젝트'(FEATURED)와 '실제 프로젝트로 증명하는 기술력'(MAJOR) 카드는
-- 구축사례 화면(project_case)과 내용이 달라 따로 관리한다 (docs/decisions/0006).
CREATE TABLE home_case (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind                  VARCHAR(20)  NOT NULL CHECK (kind IN ('FEATURED', 'MAJOR')),
    client_ko             VARCHAR(100) NOT NULL,                -- 기관명
    client_en             VARCHAR(100),
    title_ko              VARCHAR(200) NOT NULL,
    title_en              VARCHAR(200),
    summary_ko            VARCHAR(500) NOT NULL DEFAULT '',
    summary_en            VARCHAR(500),
    period_ko             VARCHAR(100) NOT NULL DEFAULT '',     -- 수행 기간. 예: 45개월 연속
    period_en             VARCHAR(100),
    field_ko              VARCHAR(100) NOT NULL DEFAULT '',     -- 기간이 없을 때 보여 줄 분야
    field_en              VARCHAR(100),
    image_id              BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,
    icon                  VARCHAR(30)  NOT NULL DEFAULT 'bldg', -- 기관 아이콘 이름
    scene                 VARCHAR(20)  NOT NULL DEFAULT 'gov' CHECK (scene IN ('gov', 'court', 'office', 'ai', 'server', 'city')),
    progress              SMALLINT     CHECK (progress BETWEEN 0 AND 100),  -- 수행 기간 막대 길이(%), MAJOR 카드
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    is_visible            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_home_case_order ON home_case (kind, sort_order, id);

-- 메인 대표 프로젝트는 home_case 로 옮겼으므로 구축사례의 featured 표시는 쓰지 않는다
ALTER TABLE project_case DROP COLUMN is_featured;

-- 협력 기관 아이콘 (로고 이미지가 없을 때 보임)
ALTER TABLE partner ADD COLUMN icon VARCHAR(30) NOT NULL DEFAULT 'bldg';
