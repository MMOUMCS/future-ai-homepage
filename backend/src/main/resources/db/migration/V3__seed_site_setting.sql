-- V3: 사이트 설정 초기값. 사용자 화면(frontend/lib/content/site.js)에 고정으로 있던 값을 그대로 넣는다.
-- 실제 값은 관리자 화면(설정)에서 바꾼다. 이미 값을 바꾼 경우(빈 값이 아닌 경우)에는 덮어쓰지 않는다.
UPDATE site_setting SET
    company_name_ko  = '(주)퓨처에이아이',
    ceo_name_ko      = '홍길동',
    business_reg_no  = '000-00-00000',
    tel              = '00-0000-0000',
    fax              = '00-0000-0000',
    contact_email    = 'contact@example.com',
    address_ko       = '주소 입력 예정',
    address_en       = 'Address to be added',
    footer_slogan_ko = '공공의 데이터를, 현장에서 작동하는 AI로.',
    footer_slogan_en = 'Public data, turned into AI that works in the field.',
    updated_at       = now()
WHERE id = 1 AND company_name_ko = '';
