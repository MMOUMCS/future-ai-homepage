-- V2: 초기 콘텐츠 스키마
-- 설계 원칙은 docs/decisions/0003-db-schema-and-api-contract.md 참고.
--  * 관리자에서 편집하는 문구는 한/영 컬럼(_ko, _en)을 둔다. _en이 비면 공개 API가 _ko로 대체한다.
--  * 목록형 콘텐츠(사업영역, 솔루션, 실적, 공지, 팝업 …)는 테이블, 화면 고정 위치의 문구 묶음은 page_section(JSONB).
--  * JSONB 안의 다국어 문구는 {"ko": "...", "en": "..."} 형태이며, 구조 검증은 백엔드 DTO가 담당한다.
--  * 모든 시간은 timestamptz.

-- =========================================================
-- 1. 관리자 계정 (계정 1개를 여러 명이 공유)
-- =========================================================
CREATE TABLE admin_account (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username              VARCHAR(50)  NOT NULL UNIQUE,
    password_hash         VARCHAR(100) NOT NULL,
    failed_login_count    INTEGER      NOT NULL DEFAULT 0 CHECK (failed_login_count >= 0),
    locked_until          TIMESTAMPTZ,
    last_login_at         TIMESTAMPTZ,
    last_login_ip         VARCHAR(45),
    password_changed_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- 로그인 시도 기록 (공유 계정이라 사람 대신 시각·IP로 추적)
CREATE TABLE admin_login_history (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username              VARCHAR(50)  NOT NULL,
    success               BOOLEAN      NOT NULL,
    ip                    VARCHAR(45)  NOT NULL,
    user_agent            VARCHAR(500),
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_admin_login_history_created_at ON admin_login_history (created_at DESC);

-- 주요 변경 이력 (생성·수정·삭제)
CREATE TABLE admin_audit_log (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    action                VARCHAR(20)  NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'PASSWORD_CHANGE', 'SETTING_CHANGE')),
    target_type           VARCHAR(50)  NOT NULL,
    target_id             VARCHAR(100),
    ip                    VARCHAR(45)  NOT NULL,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_admin_audit_log_created_at ON admin_audit_log (created_at DESC);

-- =========================================================
-- 2. 사이트 설정 (행 1개만 존재)
-- =========================================================
CREATE TABLE site_setting (
    id                        SMALLINT     PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    inquiry_notify_email      VARCHAR(254),
    company_name_ko           VARCHAR(100) NOT NULL DEFAULT '',
    company_name_en           VARCHAR(100),
    ceo_name_ko               VARCHAR(50)  NOT NULL DEFAULT '',
    ceo_name_en               VARCHAR(50),
    business_reg_no           VARCHAR(20)  NOT NULL DEFAULT '',
    tel                       VARCHAR(30)  NOT NULL DEFAULT '',
    fax                       VARCHAR(30),
    contact_email             VARCHAR(254) NOT NULL DEFAULT '',
    address_ko                VARCHAR(300) NOT NULL DEFAULT '',
    address_en                VARCHAR(300),
    footer_slogan_ko          VARCHAR(200) NOT NULL DEFAULT '',
    footer_slogan_en          VARCHAR(200),
    updated_at                TIMESTAMPTZ  NOT NULL DEFAULT now()
);
INSERT INTO site_setting (id) VALUES (1);

-- =========================================================
-- 3. 이미지 (파일은 uploads 볼륨, 여기에는 메타데이터)
-- =========================================================
CREATE TABLE media_file (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    storage_key           VARCHAR(200) NOT NULL UNIQUE,      -- 서버가 생성한 상대 경로. 예: 2026/12/9f1c….webp
    original_filename     VARCHAR(255) NOT NULL,
    content_type          VARCHAR(50)  NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml')),
    size_bytes            BIGINT       NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
    width                 INTEGER      CHECK (width > 0),
    height                INTEGER      CHECK (height > 0),
    alt_ko                VARCHAR(200),
    alt_en                VARCHAR(200),
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_media_file_created_at ON media_file (created_at DESC);

-- JSONB·공지 본문처럼 FK로 묶을 수 없는 곳에서 쓰는 이미지 기록. 저장 시 서비스가 갱신한다.
-- 이 표 또는 *_image_id FK가 참조하는 이미지는 삭제할 수 없다.
CREATE TABLE media_usage (
    media_id              BIGINT       NOT NULL REFERENCES media_file (id) ON DELETE RESTRICT,
    owner_type            VARCHAR(50)  NOT NULL,             -- 예: PAGE_SECTION, NOTICE, BUSINESS_AREA
    owner_id              VARCHAR(100) NOT NULL,
    PRIMARY KEY (media_id, owner_type, owner_id)
);
CREATE INDEX idx_media_usage_owner ON media_usage (owner_type, owner_id);

-- =========================================================
-- 4. 화면 고정 위치의 문구 묶음 (메인·회사소개 섹션 등)
-- =========================================================
CREATE TABLE page_section (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    page_key              VARCHAR(30)  NOT NULL CHECK (page_key IN ('home', 'company', 'business', 'solution', 'case', 'notice', 'common')),
    section_key           VARCHAR(50)  NOT NULL,
    content               JSONB        NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(content) = 'object'),
    is_visible            BOOLEAN      NOT NULL DEFAULT TRUE,
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    UNIQUE (page_key, section_key)
);

-- =========================================================
-- 5. 회사소개: 연혁, 협력 기관
-- =========================================================
CREATE TABLE company_history (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    year                  SMALLINT     NOT NULL CHECK (year BETWEEN 1900 AND 2100),
    title_ko              VARCHAR(100) NOT NULL,
    title_en              VARCHAR(100),
    items                 JSONB        NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(items) = 'array'),  -- [{"ko","en"}]
    image_id              BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    is_visible            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_company_history_order ON company_history (year, sort_order);

-- 메인 기관 티커와 회사소개 협력 기관에 함께 쓴다.
CREATE TABLE partner (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name_ko               VARCHAR(100) NOT NULL,
    name_en               VARCHAR(100),
    logo_image_id         BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    is_visible            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_partner_order ON partner (sort_order, id);

-- =========================================================
-- 6. 솔루션 (FUTURE AI SUITE 제품)
-- =========================================================
CREATE TABLE solution (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug                  VARCHAR(50)  NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),   -- 화면 주소에 쓰임. 예: flux
    name                  VARCHAR(50)  NOT NULL,                                       -- 제품명은 한/영 공통. 예: FLUX
    group_code            VARCHAR(20)  NOT NULL CHECK (group_code IN ('DATA', 'AI', 'SERVICE')),
    function_ko           VARCHAR(100) NOT NULL,
    function_en           VARCHAR(100),
    background_ko         VARCHAR(500) NOT NULL DEFAULT '',
    background_en         VARCHAR(500),
    output_ko             VARCHAR(200) NOT NULL DEFAULT '',
    output_en             VARCHAR(200),
    performance_ko        VARCHAR(200) NOT NULL DEFAULT '',
    performance_en        VARCHAR(200),
    content               JSONB        NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(content) = 'object'),  -- 장점·기능·입력·관리·처리 순서 등
    image_id              BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    is_visible            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_solution_order ON solution (sort_order, id);

-- =========================================================
-- 7. 사업영역
-- =========================================================
CREATE TABLE business_area (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug                  VARCHAR(50)  NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),   -- 예: genai
    name_ko               VARCHAR(100) NOT NULL,
    name_en               VARCHAR(100),
    eyebrow_ko            VARCHAR(100) NOT NULL DEFAULT '',     -- 제목 위 작은 문구
    eyebrow_en            VARCHAR(100),
    title_ko              VARCHAR(200) NOT NULL DEFAULT '',
    title_en              VARCHAR(200),
    lead_ko               VARCHAR(500) NOT NULL DEFAULT '',     -- 상단 소개 문구
    lead_en               VARCHAR(500),
    overview_ko           VARCHAR(1000) NOT NULL DEFAULT '',    -- 서비스 개요
    overview_en           VARCHAR(1000),
    banner_image_id       BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,
    content               JSONB        NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(content) = 'object'),  -- 특장점 카드·서비스 항목 등
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    is_visible            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_business_area_order ON business_area (sort_order, id);

CREATE TABLE business_area_solution (
    business_area_id      BIGINT       NOT NULL REFERENCES business_area (id) ON DELETE CASCADE,
    solution_id           BIGINT       NOT NULL REFERENCES solution (id) ON DELETE RESTRICT,
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    PRIMARY KEY (business_area_id, solution_id)
);

-- =========================================================
-- 8. 구축사례(실적)
-- =========================================================
-- 분류 코드는 화면 주소(#case-si 등)에 쓰이므로 고정하고, 이름·설명만 관리자에서 바꾼다.
CREATE TABLE project_case_category (
    code                  VARCHAR(20)  PRIMARY KEY CHECK (code ~ '^[a-z0-9-]+$'),
    tag                   VARCHAR(50)  NOT NULL,                -- 영문 표기 라벨. 예: GENERATIVE AI
    name_ko               VARCHAR(100) NOT NULL,
    name_en               VARCHAR(100),
    description_ko        VARCHAR(200) NOT NULL DEFAULT '',
    description_en        VARCHAR(200),
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
INSERT INTO project_case_category (code, tag, name_ko, name_en, description_ko, description_en, sort_order) VALUES
    ('si',     'SI',            'SI 서비스',            'SI Services',            '구축·운영·유지관리',        'Build, operation and maintenance', 1),
    ('genai',  'GENERATIVE AI', '생성형 AI·AI 플랫폼',  'Generative AI & AI Platforms', 'RAG, LLM, LLMOps',     'RAG, LLM, LLMOps',                 2),
    ('aidata', 'AI DATA',       'AI 데이터·빅데이터',   'AI Data & Big Data',     '학습데이터, 데이터 플랫폼', 'Training data, data platforms',    3),
    ('ax',     'CONSULTING',    'AX 컨설팅',            'AX Consulting',          'ISP·ISMP, 업무혁신',        'ISP/ISMP, business innovation',    4);

CREATE TABLE project_case (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_code         VARCHAR(20)  NOT NULL REFERENCES project_case_category (code) ON DELETE RESTRICT,
    year                  SMALLINT     NOT NULL CHECK (year BETWEEN 1900 AND 2100),
    client_ko             VARCHAR(100) NOT NULL DEFAULT '',     -- 발주 기관
    client_en             VARCHAR(100),
    title_ko              VARCHAR(200) NOT NULL,
    title_en              VARCHAR(200),
    summary_ko            VARCHAR(300) NOT NULL DEFAULT '',     -- 한 줄 요약 (목록)
    summary_en            VARCHAR(300),
    description_ko        VARCHAR(2000) NOT NULL DEFAULT '',    -- 상세 설명 (메인 구축사례 카드)
    description_en        VARCHAR(2000),
    period_ko             VARCHAR(100) NOT NULL DEFAULT '',     -- 수행 기간. 예: 45개월 연속
    period_en             VARCHAR(100),
    field_ko              VARCHAR(100) NOT NULL DEFAULT '',     -- 분야. 예: 입법 지원
    field_en              VARCHAR(100),
    image_id              BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,
    is_major              BOOLEAN      NOT NULL DEFAULT FALSE,  -- '주요 프로젝트' 탭과 메인 구축사례
    is_featured           BOOLEAN      NOT NULL DEFAULT FALSE,  -- 메인 '대표 프로젝트'
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    is_visible            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_project_case_list ON project_case (category_code, year DESC, sort_order);

CREATE TABLE project_case_solution (
    project_case_id       BIGINT       NOT NULL REFERENCES project_case (id) ON DELETE CASCADE,
    solution_id           BIGINT       NOT NULL REFERENCES solution (id) ON DELETE RESTRICT,
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    PRIMARY KEY (project_case_id, solution_id)
);

-- =========================================================
-- 9. 공지사항 (리치 에디터, 서버에서 정화한 HTML만 저장)
-- =========================================================
CREATE TABLE notice (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title_ko              VARCHAR(200) NOT NULL,
    title_en              VARCHAR(200),
    body_html_ko          TEXT         NOT NULL DEFAULT '',
    body_html_en          TEXT,
    author_name           VARCHAR(50)  NOT NULL DEFAULT '관리자',
    is_pinned             BOOLEAN      NOT NULL DEFAULT FALSE,
    is_published          BOOLEAN      NOT NULL DEFAULT TRUE,
    published_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    view_count            BIGINT       NOT NULL DEFAULT 0 CHECK (view_count >= 0),
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_notice_public_list ON notice (is_published, is_pinned DESC, published_at DESC, id DESC);

-- =========================================================
-- 10. 팝업 (이미지형)
-- =========================================================
CREATE TABLE popup (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title                 VARCHAR(100) NOT NULL,                -- 관리용 이름 (화면에 노출되지 않음)
    image_id              BIGINT       NOT NULL REFERENCES media_file (id) ON DELETE RESTRICT,
    image_en_id           BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,  -- 영문 화면용. 없으면 image_id
    alt_ko                VARCHAR(200) NOT NULL DEFAULT '',
    alt_en                VARCHAR(200),
    link_url              VARCHAR(500),
    open_in_new_tab       BOOLEAN      NOT NULL DEFAULT FALSE,
    starts_at             TIMESTAMPTZ  NOT NULL,
    ends_at               TIMESTAMPTZ,
    sort_order            INTEGER      NOT NULL DEFAULT 0,
    is_active             BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CHECK (ends_at IS NULL OR ends_at > starts_at),
    CHECK (link_url IS NULL OR link_url ~ '^(https?://|/)')
);
CREATE INDEX idx_popup_active ON popup (is_active, starts_at, ends_at);

-- =========================================================
-- 11. 문의 (3년 보관 후 자동 파기)
-- =========================================================
CREATE TABLE inquiry (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category              VARCHAR(20)  NOT NULL CHECK (category IN ('PRODUCT', 'SUPPORT', 'PARTNERSHIP')),
    product_interest      VARCHAR(50),                          -- 소분류: 솔루션 slug 또는 NULL(상담 후 결정)
    name                  VARCHAR(50)  NOT NULL,
    organization          VARCHAR(100),
    email                 VARCHAR(254) NOT NULL,
    phone                 VARCHAR(30),
    message               VARCHAR(5000) NOT NULL,
    lang                  VARCHAR(2)   NOT NULL DEFAULT 'ko' CHECK (lang IN ('ko', 'en')),
    privacy_consent       BOOLEAN      NOT NULL CHECK (privacy_consent),   -- 동의하지 않은 문의는 저장하지 않는다
    privacy_consent_at    TIMESTAMPTZ  NOT NULL,
    privacy_policy_version VARCHAR(20) NOT NULL,
    client_ip             VARCHAR(45)  NOT NULL,
    status                VARCHAR(20)  NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'DONE')),
    admin_memo            VARCHAR(2000),
    notify_status         VARCHAR(20)  NOT NULL DEFAULT 'PENDING' CHECK (notify_status IN ('PENDING', 'SENT', 'FAILED', 'SKIPPED')),
    notified_at           TIMESTAMPTZ,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
-- 목록 조회와 보관 기간 경과분 파기(created_at < now() - interval '3 years')에 사용
CREATE INDEX idx_inquiry_created_at ON inquiry (created_at DESC);
CREATE INDEX idx_inquiry_status ON inquiry (status, created_at DESC);

-- =========================================================
-- 12. SEO (화면별 제목·설명·공유 이미지, 'default'는 기본값)
-- =========================================================
CREATE TABLE seo_page (
    page_key              VARCHAR(30)  PRIMARY KEY CHECK (page_key IN ('default', 'home', 'company', 'business', 'solution', 'case', 'notice', 'contact')),
    title_ko              VARCHAR(70)  NOT NULL DEFAULT '',
    title_en              VARCHAR(70),
    description_ko        VARCHAR(200) NOT NULL DEFAULT '',
    description_en        VARCHAR(200),
    keywords_ko           VARCHAR(300),
    keywords_en           VARCHAR(300),
    og_image_id           BIGINT       REFERENCES media_file (id) ON DELETE RESTRICT,
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now()
);
INSERT INTO seo_page (page_key) VALUES
    ('default'), ('home'), ('company'), ('business'), ('solution'), ('case'), ('notice'), ('contact');
