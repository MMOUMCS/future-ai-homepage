-- 사업영역마다 다른 상단 사진 (없으면 [화면 문구] › 사업영역 상단의 공통 배경 사진, 그것도 없으면 시안 기본 사진)
ALTER TABLE business_area
    ADD COLUMN hero_image_id BIGINT REFERENCES media_file (id) ON DELETE RESTRICT;
