package com.futureai.homepage.section;

import static com.futureai.homepage.common.content.ContentSchema.image;
import static com.futureai.homepage.common.content.ContentSchema.link;
import static com.futureai.homepage.common.content.ContentSchema.list;
import static com.futureai.homepage.common.content.ContentSchema.lt;
import static com.futureai.homepage.common.content.ContentSchema.ltArea;
import static com.futureai.homepage.common.content.ContentSchema.object;
import static com.futureai.homepage.common.content.ContentSchema.root;
import static com.futureai.homepage.common.content.ContentSchema.text;

import com.futureai.homepage.common.content.ContentSchema;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 화면별로 허용하는 섹션과 각 섹션의 입력 칸 (docs/api/page-sections.md).
 * 여기에 없는 pageKey·sectionKey는 저장할 수 없다.
 */
public final class SectionSchemas {

    public record Def(String sectionKey, String label, ContentSchema schema) {
    }

    private static final int EYEBROW = 100;
    private static final int TITLE = 200;
    private static final int LEAD = 1000;
    private static final int LABEL = 50;
    private static final String UNUSED = "지금 시안 2 메인 화면에는 보이지 않습니다 (예전 화면용 문구, 지우지 않고 남겨 둠).";

    private static final Map<String, List<Def>> PAGES = new LinkedHashMap<>();

    static {
        PAGES.put("common", List.of(
                new Def("contact-cta", "문의 안내 (메인 문의·회사소개 하단)", root(eyebrow(), title(), lead(),
                        object("cta", "버튼", lt("label", "버튼 문구", LABEL), link("link", "버튼 링크"))))));

        // 시안 2 (v16): 실사 사진 + 한글 제목 메인. 화면 순서대로 정의한다.
        // 사업영역 카드·제품 목록의 이름은 상단 메뉴와 같은 고정 문구라 화면 코드(components/home/v16/menu.js)에 둔다.
        PAGES.put("home", List.of(
                new Def("hero", "첫 화면 (사진 슬라이드)", root(image("imageId", "공통 배경 사진 (슬라이드에 사진이 없을 때)"),
                        list("items", "슬라이드", 5, lt("label", "작은 영문 제목", LABEL), lt("title", "큰 제목", 60),
                                ltArea("description", "설명", 300), image("imageId", "슬라이드 사진")))
                        .withHelp("슬라이드는 6초마다 넘어가며 사진이 천천히 확대됩니다. 첫 슬라이드의 큰 제목이 이 화면의 대표 제목(h1)입니다. "
                                + "사진이 없으면 공통 배경 사진, 그것도 없으면 기본 사진이 보입니다. "
                                + "아래 버튼(사업영역 보기·AI 답변 체험하기)과 바로가기(솔루션·구축사례·문의하기)는 메뉴 이름과 같은 고정 문구입니다.")),
                new Def("overview", "실적 수치 (TRACK RECORD)", root(eyebrow(), title(), lead(),
                        list("items", "숫자", 6, text("value", "숫자", 20), lt("unit", "단위", 20),
                                lt("label", "설명", LABEL)),
                        lt("chartTitle", "그래프 제목 (지금 화면에는 보이지 않음)", EYEBROW))
                        .withHelp("가운데 제목 아래 큰 숫자로 보이며 앞에서 4개까지 보입니다. 숫자는 화면에 들어오면 0부터 올라갑니다.")),
                new Def("partners", "협력 기관 로고 두 줄", root(title())
                        .withHelp("실적 수치 바로 아래 두 줄로 흐릅니다 (위 줄은 왼쪽, 아래 줄은 오른쪽). 로고는 [협력 기관] 메뉴에서 올리고, "
                                + "로고가 없는 기관은 이름 글자로 보입니다. 제목은 화면 읽기 프로그램용으로만 씁니다.")),
                new Def("areas", "사업영역 카드 (BUSINESS)", root(eyebrow(), title(), lead(),
                        list("items", "카드 사진 (사업영역 순서대로)", 5, image("imageId", "사진")))
                        .withHelp("카드 5장의 이름·링크는 상단 [사업영역] 메뉴와 같고, 마우스를 올리면 보이는 소개는 [사업영역] 메뉴의 요약입니다. "
                                + "카드 사진은 위에서부터 생성형 AI, 데이터 플랫폼·빅데이터, AI 데이터 구축·분석, 예측·분석 AI, AX 컨설팅·업무혁신 순서이며, "
                                + "비워 두면 기본 사진이 보입니다.")),
                new Def("suite", "솔루션 (PRODUCT)", root(eyebrow(), title(), lead())
                        .withHelp("남색 띠에 8층 판으로 보입니다. 제품 이름·기능과 묶음 이름(데이터 기반·AI 활용·서비스 연계)은 상단 [솔루션] 메뉴와 같고, "
                                + "제품 그림·설명·특징(장점 앞 3개)은 [솔루션] 메뉴의 제품 값을 씁니다.")),
                new Def("try", "AI 답변 체험 (LIVE DEMO)", root(eyebrow(), title(), lead())
                        .withHelp("방문자가 질문을 입력하거나 추천 질문을 누르면 질문 유형을 판단해 8단계 처리 과정과 예시 답변을 보여 줍니다. "
                                + "추천 질문과 답변은 시연용 고정 문구이며 실제 모델을 호출하지 않습니다.")),
                new Def("figures", "회사 수치 (설립·매출·고객사 등)", root(eyebrow(), title(), lead(),
                        lt("note", "작은 안내 문구 (예: 수치는 예시 값입니다)", LEAD),
                        image("imageId", "배경 이미지 (지금 화면에는 보이지 않음)"),
                        list("items", "수치", 6, text("value", "숫자", 20), lt("unit", "단위", 20), lt("label", "설명", LABEL)))
                        .withHelp("왼쪽 글 옆에 카드 두 줄이 엇갈려 보입니다 (6개까지). 숫자는 글자로 넣어도 됩니다 (예: 20XX).")),
                new Def("cert", "인증·특허 (CERTIFICATION)", root(eyebrow(), title(), lead(),
                        list("items", "인증", 12, lt("title", "이름", 30), lt("sub", "작은 설명", 30)))
                        .withHelp("한 줄에 4개씩 보입니다. 항목이 없으면 이 섹션은 보이지 않습니다.")),
                new Def("cases", "주요 프로젝트 (REFERENCE)", root(eyebrow(), title(), lead())
                        .withHelp("[메인 구축사례] 메뉴 '실제 프로젝트'의 앞 2개가 큰 사진 카드(기관·사업명·요약·기간)로, "
                                + "나머지는 '그 외 수행 기관' 이름으로 보입니다. 기간이 숫자로 시작하면 큰 숫자로 보입니다 (예: 45개월 연속).")),
                new Def("news", "퓨처AI 소식 (PR CENTER)", root(eyebrow(), title(), lead())
                        .withHelp("최근 공지사항 6개가 사진 카드로 2초마다 넘어갑니다. 공지사항이 없으면 [예시] 소식이 보입니다.")),
                new Def("clients", "고객사 격자 (CLIENT & PARTNER)", root(eyebrow(), lead())
                        .withHelp(UNUSED)),
                new Def("business", "사업 소개 슬라이드", root(eyebrow(), title(), lead(),
                        list("items", "슬라이드", 6,
                                lt("title", "제목", TITLE), ltArea("description", "설명", LEAD),
                                image("imageId", "큰 이미지"), image("subImageId", "작은 이미지"),
                                link("link", "자세히 보기 링크"),
                                list("points", "세부 항목", 4, lt("title", "제목", TITLE),
                                        ltArea("description", "설명", LEAD))))
                        .withHelp(UNUSED)),
                new Def("showcase", "검은 배경 구간 (01·02·03)", root(eyebrow(), title(),
                        list("items", "구간", 3, lt("label", "영문 라벨", LABEL), lt("title", "제목", TITLE),
                                ltArea("description", "설명", LEAD), image("imageId", "배경 이미지 (GIF 가능)"),
                                list("slides", "흐르는 카드", 12, lt("title", "제목", TITLE),
                                        lt("description", "설명", TITLE), image("imageId", "카드 이미지"),
                                        link("link", "링크"))))
                        .withHelp(UNUSED)),
                new Def("featured", "대표 프로젝트 제목", root(eyebrow(), title()).withHelp(UNUSED)),
                new Def("security", "보안·운영", root(eyebrow(), title(), lead(),
                        list("items", "항목", 6, lt("title", "제목", TITLE), ltArea("description", "설명", LEAD)))
                        .withHelp(UNUSED)),
                new Def("process", "수행 절차", root(eyebrow(), title(), lead(), steps()).withHelp(UNUSED))));

        PAGES.put("company", List.of(
                new Def("page-hero", "상단 제목", root(title(), lead(), image("imageId", "배경 이미지"))),
                new Def("about", "회사 개요", root(eyebrow(), title(), lead(),
                        list("items", "개요 항목", 6, lt("label", "항목명", LABEL), lt("value", "값", TITLE)))
                        .withHelp("회사소개 첫 섹션에 제목(큰 문장)과 개요 항목(앞 4개에 아이콘)이 보입니다. 작은 제목·설명은 지금 화면에 보이지 않습니다.")),
                new Def("principles", "일하는 방식", root(eyebrow(), title(), lead(),
                        list("items", "항목", 4, lt("label", "영문 라벨", LABEL), lt("title", "제목", TITLE),
                                ltArea("description", "설명", LEAD), image("imageId", "이미지")))
                        .withHelp("지금 시안 2 회사소개 화면에는 보이지 않습니다 (예전 화면용 문구, 지우지 않고 남겨 둠).")),
                new Def("vision", "비전·핵심가치", root(eyebrow(), title(), lead(),
                        list("items", "핵심가치", 6, lt("title", "이름", TITLE), lt("label", "영문 라벨", LABEL),
                                ltArea("description", "설명", LEAD)))
                        .withHelp("제목(큰 문장)과 핵심가치의 이름·설명이 보입니다. 작은 제목·위 설명 문구·영문 라벨은 지금 화면에 보이지 않습니다.")),
                new Def("history", "연혁 제목", root(eyebrow(), title(), lead())
                        .withHelp("제목만 연혁 위에 작게 보입니다. 연도별 항목은 [연혁] 메뉴에서 관리합니다.")),
                new Def("process", "수행 흐름", root(eyebrow(), title(), lead(), steps())
                        .withHelp("단계 제목만 핵심사업 아래 '수행 범위' 한 줄에 화살표로 이어서 보입니다.")),
                new Def("photo-band", "사진", root(
                        list("items", "사진", 4, lt("title", "사진 문구", TITLE), image("imageId", "사진")))
                        .withHelp("1번째 사진은 비전 아래, 2번째 사진은 핵심사업 위에 가로로 넓게(가로 약 900×세로 300) 보입니다. "
                                + "사진이 없으면 기본 사진을 씁니다. 사진 문구는 지금 화면에 보이지 않습니다.")),
                new Def("core-business", "핵심 사업", root(title(), lead(),
                        list("items", "사업", 6, lt("title", "제목", TITLE), ltArea("description", "설명", LEAD),
                                list("points", "세부 항목", 4, lt("title", "제목", TITLE)),
                                link("link", "링크")))
                        .withHelp("사업마다 제목(앞 3개에 아이콘)과 세부 항목이 한 줄로 보입니다. 설명·링크와 위 설명 문구는 지금 화면에 보이지 않습니다.")),
                new Def("partners", "협력 기관 제목", root(title())
                        .withHelp("기관 이름은 [협력 기관] 메뉴에서 관리합니다."))));

        for (String page : List.of("business", "solution", "case", "notice")) {
            PAGES.put(page, List.of(new Def("page-hero", "상단 제목·배경",
                    root(title(), lead(), image("imageId", "배경 이미지")))));
        }
    }

    private SectionSchemas() {
    }

    public static boolean isPage(String pageKey) {
        return PAGES.containsKey(pageKey);
    }

    public static List<Def> of(String pageKey) {
        return PAGES.getOrDefault(pageKey, List.of());
    }

    public static Def find(String pageKey, String sectionKey) {
        return of(pageKey).stream().filter(d -> d.sectionKey().equals(sectionKey)).findFirst().orElse(null);
    }

    private static ContentSchema eyebrow() {
        return lt("eyebrow", "작은 제목", EYEBROW);
    }

    private static ContentSchema title() {
        return ltArea("title", "제목", TITLE);
    }

    private static ContentSchema lead() {
        return ltArea("lead", "설명", LEAD);
    }

    private static ContentSchema steps() {
        return list("items", "단계", 6, lt("label", "단계 라벨", LABEL), lt("title", "제목", TITLE),
                ltArea("description", "설명", LEAD));
    }
}
