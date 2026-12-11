# 0002. 저장소 구조와 실행 환경

- 상태: 확정
- 결정일: 2026-12-01

## 결정

1. **모노레포**: `frontend/`(Next.js), `backend/`(Spring Boot), `nginx/`, `docs/`를 한 저장소에 둔다. API 변경과 화면 변경을 한 PR에서 함께 검토할 수 있다.
2. **단일 도메인 + Nginx 라우팅**: `/api/**` → 백엔드, `/uploads/**` → 업로드 볼륨(Nginx가 읽기 전용으로 직접 제공), 나머지 → Next.js. CORS가 필요 없고 세션 쿠키 관리가 단순하다.
3. **API 경로 접두사**: 공개 `/api/public/**`, 관리자 `/api/admin/**`, 헬스 체크 `/api/actuator/health`. 관리자 API는 백엔드에서 인증을 강제하고 나머지 경로는 기본 거부한다. (보안 설정은 5단계)
4. **버전** (2026-12-01 기준, Maven Central·npm에서 확인)
   - Java 21 LTS, Spring Boot 4.1.3 (4.2.0은 갓 나온 버전이라 안정화된 4.1 패치 버전 선택), Gradle 9.9.3
   - Flyway 12.4 (Spring Boot 관리 버전) + `flyway-database-postgresql`
   - PostgreSQL 17
   - Next.js 16.4.6, React 19.3, Node.js 22 LTS
   - Nginx 1.28
5. **스키마 관리**: Flyway만 사용, JPA `ddl-auto=validate`, `open-in-view=false`.
6. **테스트 DB**: Testcontainers PostgreSQL. 실제 마이그레이션을 매 테스트마다 적용해 검증한다.
7. **컨테이너**: 백엔드는 비root 사용자(UID 1001)로 실행하고 업로드 볼륨(`/app/uploads`)에 쓴다. 프론트엔드는 Next.js `standalone` 출력을 `node` 사용자로 실행한다.
8. **Git 전략**: GitHub Flow (`main` + 짧은 작업 브랜치 + PR + Squash merge). 1~2인 개발 규모에 Git Flow(develop 브랜치)는 병합 비용만 늘어 쓰지 않는다.
9. **이식성**: 운영 서버가 미정이므로 Docker Compose 외의 특정 클라우드 서비스에 의존하지 않는다.
