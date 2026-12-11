# 오픈 체크리스트

실제 서비스를 여는 날 전후로 확인할 것. 위에서부터 순서대로 진행하고, 끝난 항목은 이 파일을 고쳐 체크하거나 PR 설명에 남긴다.
서버 설치 방법은 [런북](runbook.md), 보안 점검 결과는 [보안 점검](security-review.md) 참고.

## 1. 오픈 2주 전까지: 콘텐츠

- [ ] **임시 사진 교체**: 시안에 쓰인 Unsplash 사진을 실제 사진으로 바꾼다. 현재 아래 파일에서 `images.unsplash.com`을 쓰고 있다.
      `frontend/components/home/SuiteSection.js`, `frontend/lib/content/businessAreas.js`, `frontend/lib/content/sections.js`, `frontend/lib/content/homeCases.js`
      (관리자 화면으로 옮겨지는 영역은 관리자에서 이미지 업로드로 교체). 다 바꾸면 확인:
      `grep -rn "images.unsplash.com" frontend/app frontend/components frontend/lib` 결과가 없어야 한다.
- [ ] 다 바꾼 뒤 CSP에서 `https://images.unsplash.com`을 지운다 (`nginx/prod/snippets/security-headers.conf`).
- [ ] **실제 콘텐츠 입력**: 회사소개(연혁·조직·오시는 길), 사업영역, 솔루션, 구축사례, 사이트 설정(회사명·주소·대표 메일·전화), SEO 제목·설명.
- [ ] 공지사항 첫 글과 필요하면 오픈 안내 팝업 등록 (게시 기간 확인).
- [ ] 영어 화면을 쓰는 곳은 영어 문구도 입력.
- [ ] 파비콘·대표 이미지(공유 미리보기) 교체.
- [ ] **개인정보 처리방침 페이지**: 문의 폼의 "(처리방침 링크 연결 예정)"과 푸터 링크를 실제 처리방침으로 연결한다.
      처리방침에 수집 항목, 보관 기간(접수 후 3년), **백업 보관 기간(최대 약 6개월)**, 문의 담당자를 적고, 버전을 `.env`의 `PRIVACY_POLICY_VERSION`과 맞춘다.
- [ ] 개발 중 넣은 시험용 공지·팝업·문의·이미지 삭제.

## 2. 오픈 1주 전까지: 서버와 계정

- [ ] 운영 서버 결정 (지금 NAS로 할지, 클라우드로 옮길지). 옮긴다면 [런북 "서버 이전"](runbook.md#서버-이전) 참고.
- [ ] 도메인 DNS가 운영 서버를 가리킴 (`DOMAIN`, `www`).
- [ ] 런북 §2 순서대로 서버 준비, GitHub Secrets·Variables, `production` 환경 승인자 설정.
- [ ] 서버 `.env` 작성: `DB_PASSWORD`는 `openssl rand -base64 32`로 만든 값, 파일 권한 600.
- [ ] Let's Encrypt `--staging` 시험 발급 → 실제 발급. 브라우저에서 자물쇠 확인.
- [ ] **실제 메일 계정 연결**: 회사 메일(SMTP) 계정 정보를 `.env`의 `MAIL_HOST`·`MAIL_PORT`·`MAIL_USERNAME`·`MAIL_PASSWORD`·`MAIL_FROM`에 넣는다.
      보내는 주소의 도메인에 SPF·DKIM을 설정해야 스팸함으로 가지 않는다. 관리자 > 사이트 설정에서 **알림 받을 주소**를 입력한다.
      확인: 사이트에서 시험 문의를 넣고 메일이 오는지, 관리자 > 문의에 알림 상태가 SENT인지.
- [ ] 운영 서버에서는 Mailpit을 쓰지 않는다 (운영 compose에는 없음).

## 3. 오픈 당일

- [ ] **관리자 초기 비밀번호 변경**: 첫 로그인 직후 관리자 화면에서 비밀번호를 바꾸고, 서버 `.env`의 `ADMIN_INITIAL_PASSWORD` 값을 지운다.
- [ ] 관리자 계정·비밀번호를 회사 비밀번호 관리 도구에 보관 (개인 메모·메신저에 남기지 않는다).
- [ ] 자동 백업 cron 등록 후, 첫 백업이 `/var/backups/futureai`에 생겼는지 확인.
- [ ] 다른 장소 백업(`BACKUP_RSYNC_TARGET` 또는 클라우드) 설정과 첫 복사 확인.
- [ ] **복원 연습 1회**: 받은 백업을 다른 곳에서 `restore.sh`로 복원해 사이트가 뜨는지 확인.
- [ ] 화면 점검 (PC·모바일): 메인, 회사소개, 사업영역, 솔루션, 구축사례, 공지 목록·상세, 팝업, 문의 접수, 한/영 전환.
- [ ] 보안 확인:
  - [ ] `http://<도메인>` → `https://`로 이동, `https://www.<도메인>` → 대표 도메인으로 이동
  - [ ] <https://securityheaders.com>, <https://www.ssllabs.com/ssltest/> 에서 등급 확인 (A 이상 목표)
  - [ ] 로그인하지 않고 `https://<도메인>/api/admin/inquiries` 접속 시 401
  - [ ] DB 포트(5432)·Mailpit(8025)이 외부에서 열려 있지 않은지 (`nmap` 또는 외부 포트 검사)
- [ ] GitHub 저장소: main 브랜치 보호(PR·CI 통과 필수, CI·Security 검사를 필수 체크로), Dependabot security updates 켜기.
- [ ] 검색엔진 등록(구글 서치 콘솔, 네이버 서치어드바이저)과 사이트맵 제출 — 사이트맵 기능이 있으면.

## 4. 오픈 후 정기 점검

| 주기 | 할 일 |
| --- | --- |
| 매주 | Security 워크플로 결과, Dependabot PR 확인·머지 |
| 매월 | 백업 폴더 크기·최근 백업 날짜 확인, 디스크 여유 공간, 관리자 로그인 기록(낯선 IP) 확인 |
| 분기 | 백업 복원 연습, 관리자 비밀번호 변경 검토, 사용하지 않는 관리자 계정 정리 |
| 인증서 | 자동 갱신된다. 만료 안내 메일이 오면 `dc logs certbot` 확인 |
