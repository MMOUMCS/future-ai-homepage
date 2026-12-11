package com.futureai.homepage.business;

import static com.futureai.homepage.common.content.ContentSchema.icon;
import static com.futureai.homepage.common.content.ContentSchema.image;
import static com.futureai.homepage.common.content.ContentSchema.list;
import static com.futureai.homepage.common.content.ContentSchema.lt;
import static com.futureai.homepage.common.content.ContentSchema.ltArea;
import static com.futureai.homepage.common.content.ContentSchema.ltList;
import static com.futureai.homepage.common.content.ContentSchema.root;
import static com.futureai.homepage.common.content.ContentSchema.text;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.SortOrders;
import com.futureai.homepage.common.content.ContentJson;
import com.futureai.homepage.common.content.ContentSchema;
import com.futureai.homepage.common.content.ContentValidator;
import com.futureai.homepage.common.content.DesignOptions;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FormErrors;
import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.ImageRef;
import com.futureai.homepage.media.MediaFile;
import com.futureai.homepage.media.MediaLookup;
import com.futureai.homepage.media.MediaUsageService;
import com.futureai.homepage.solution.Solution;
import com.futureai.homepage.solution.SolutionLinks;
import com.futureai.homepage.solution.SolutionSummary;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.node.ObjectNode;

@Service
public class BusinessAreaService {

    private static final String AUDIT_TYPE = "BUSINESS_AREA";
    private static final Pattern SLUG = Pattern.compile("^[a-z0-9-]{1,50}$");

    /** 사업영역 상세 화면의 카드·목록 (OpenAPI BusinessAreaContent). */
    public static final ContentSchema CONTENT = root(
            list("whyCards", "특장점 카드", 4,
                    icon("icon", "아이콘", DesignOptions.FEATURE_ICONS).withRequired(),
                    lt("title", "제목", 200).withRequired(),
                    ltList("items", "세부 항목", 5, 200),
                    image("imageId", "사진 (올리면 기본 그림 대신 보임, 없으면 기본 그림·아이콘)")),
            list("offerings", "제공 서비스", 4,
                    icon("icon", "아이콘 (기본 그림이 없는 영역에서만 보임)", DesignOptions.FEATURE_ICONS).withRequired(),
                    ltArea("text", "문구", 100).withRequired()),
            list("roadmap", "도입 로드맵 (선택)", 8, lt("title", "단계", 100), ltArea("description", "설명", 500),
                    lt("deliverable", "산출물", 100)),
            list("scenarios", "적용 시나리오 (선택)", 6, text("tag", "영문 태그", 50), lt("title", "제목", 200),
                    ltArea("target", "대상", 300), ltArea("flow", "흐름", 500)));

    public record Summary(String slug, LocalizedText name, LocalizedText lead) {
    }

    public record AdminBusinessArea(Long id, int sortOrder, String slug, LocalizedText name, LocalizedText eyebrow,
                                    LocalizedText title, LocalizedText lead, LocalizedText overview,
                                    Long bannerImageId, ImageRef bannerImage, Long heroImageId, ImageRef heroImage,
                                    ObjectNode content,
                                    List<Long> solutionIds, List<SolutionSummary> solutions, boolean visible,
                                    Instant createdAt, Instant updatedAt) {
    }

    public record PublicBusinessArea(String slug, LocalizedText name, LocalizedText lead, LocalizedText eyebrow,
                                     LocalizedText title, LocalizedText overview, ImageRef bannerImage,
                                     ImageRef heroImage,
                                     ObjectNode content, List<SolutionSummary> solutions, Summary next) {
    }

    private final BusinessAreaRepository repository;
    private final SolutionLinks links;
    private final ContentJson contentJson;
    private final MediaLookup mediaLookup;
    private final MediaUsageService mediaUsageService;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public BusinessAreaService(BusinessAreaRepository repository, SolutionLinks links, ContentJson contentJson,
                               MediaLookup mediaLookup, MediaUsageService mediaUsageService,
                               AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.links = links;
        this.contentJson = contentJson;
        this.mediaLookup = mediaLookup;
        this.mediaUsageService = mediaUsageService;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<Summary> publicList() {
        return repository.findVisible().stream().map(BusinessAreaService::summary).toList();
    }

    @Transactional(readOnly = true)
    public PublicBusinessArea publicGet(String slug) {
        List<BusinessArea> visible = repository.findVisible();
        int index = -1;
        for (int i = 0; i < visible.size(); i++) {
            if (visible.get(i).getSlug().equals(slug)) {
                index = i;
            }
        }
        if (index < 0) {
            throw ApiException.notFound("사업영역을 찾을 수 없습니다.");
        }
        BusinessArea a = visible.get(index);
        List<SolutionSummary> solutions = links.find(SolutionLinks.Table.BUSINESS_AREA, List.of(a.getId()), true)
                .getOrDefault(a.getId(), List.of()).stream().map(s -> SolutionSummary.of(s, true)).toList();
        return new PublicBusinessArea(a.getSlug(), a.getName().withFallback(), a.getLead().withFallback(),
                a.getEyebrow().withFallback(), a.getTitle().withFallback(), a.getOverview().withFallback(),
                ImageRef.publicOf(a.getBannerImage()), ImageRef.publicOf(a.getHeroImage()),
                contentJson.forPublic(a.getContent()), solutions,
                summary(visible.get((index + 1) % visible.size())));
    }

    @Transactional(readOnly = true)
    public List<AdminBusinessArea> adminList() {
        return toAdmin(repository.findAllOrdered());
    }

    @Transactional(readOnly = true)
    public AdminBusinessArea adminGet(Long id) {
        return toAdmin(List.of(get(id))).getFirst();
    }

    @Transactional
    public AdminBusinessArea create(BusinessAreaForm form) {
        Instant now = Instant.now(clock);
        BusinessArea area = new BusinessArea(repository.maxSortOrder() + 1, now);
        Applied applied = apply(area, form, now);
        repository.save(area);
        saveLinks(area.getId(), applied);
        auditLogService.record(AuditAction.CREATE, AUDIT_TYPE, area.getId());
        return toAdmin(List.of(area)).getFirst();
    }

    @Transactional
    public AdminBusinessArea update(Long id, BusinessAreaForm form) {
        BusinessArea area = get(id);
        saveLinks(id, apply(area, form, Instant.now(clock)));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return toAdmin(List.of(area)).getFirst();
    }

    @Transactional
    public void delete(Long id) {
        BusinessArea area = get(id);
        mediaUsageService.clear(AUDIT_TYPE, id);
        repository.delete(area);
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    @Transactional
    public void reorder(List<Long> ids) {
        List<BusinessArea> all = repository.findAll();
        SortOrders.requireSameSet(ids, all.stream().map(BusinessArea::getId).toList());
        Map<Long, BusinessArea> byId = all.stream().collect(Collectors.toMap(BusinessArea::getId, Function.identity()));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).changeSortOrder(i + 1);
        }
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, "order");
    }

    private BusinessArea get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("사업영역을 찾을 수 없습니다."));
    }

    /** 검사를 마친 뒤 엔티티 밖에 저장할 값 (솔루션 연결, 본문 이미지) */
    private record Applied(List<Long> solutionIds, java.util.Set<Long> images) {
    }

    private Applied apply(BusinessArea area, BusinessAreaForm form, Instant now) {
        FormErrors errors = new FormErrors();
        String slug = errors.text("slug", form.slug(), 50, true).toLowerCase();
        if (!slug.isEmpty() && !SLUG.matcher(slug).matches()) {
            errors.add("slug", "주소 이름은 영문 소문자, 숫자, -만 쓸 수 있습니다.");
        } else if (!slug.isEmpty() && (area.getId() == null ? repository.existsBySlug(slug)
                : repository.existsBySlugAndIdNot(slug, area.getId()))) {
            errors.add("slug", "이미 쓰고 있는 주소 이름입니다.");
        }
        LocalizedText name = errors.lt("name", form.name(), 100, true);
        LocalizedText eyebrow = errors.lt("eyebrow", form.eyebrow(), 100, false);
        LocalizedText title = errors.lt("title", form.title(), 200, false);
        LocalizedText lead = errors.lt("lead", form.lead(), 500, false);
        LocalizedText overview = errors.lt("overview", form.overview(), 1000, false);
        MediaFile banner = mediaLookup.optional(form.bannerImageId(), "bannerImageId", errors);
        MediaFile hero = mediaLookup.optional(form.heroImageId(), "heroImageId", errors);
        List<Long> solutionIds = new ArrayList<>(new LinkedHashSet<>(
                form.solutionIds() == null ? List.of() : form.solutionIds()));
        if (!links.missing(solutionIds).isEmpty()) {
            errors.add("solutionIds", "없는 솔루션이 들어 있습니다.");
        }
        errors.throwIfAny();
        ContentValidator.Result content = ContentValidator.validate(CONTENT, form.content(), "content");
        contentJson.requireImages(content.images());
        area.update(new BusinessArea.Values(slug, name, eyebrow, title, lead, overview, banner, hero,
                contentJson.write(content.content()), form.visible()), now);
        return new Applied(solutionIds, content.images().keySet());
    }

    private void saveLinks(Long id, Applied applied) {
        links.replace(SolutionLinks.Table.BUSINESS_AREA, id, applied.solutionIds());
        mediaUsageService.replace(AUDIT_TYPE, id, applied.images());
    }

    private List<AdminBusinessArea> toAdmin(List<BusinessArea> areas) {
        Map<Long, List<Solution>> solutions = links.find(SolutionLinks.Table.BUSINESS_AREA,
                areas.stream().map(BusinessArea::getId).toList(), false);
        List<ObjectNode> contents = contentJson.forAdmin(areas.stream().map(BusinessArea::getContent).toList());
        List<AdminBusinessArea> result = new ArrayList<>();
        for (int i = 0; i < areas.size(); i++) {
            BusinessArea a = areas.get(i);
            List<Solution> linked = solutions.getOrDefault(a.getId(), List.of());
            ImageRef banner = ImageRef.of(a.getBannerImage());
            ImageRef hero = ImageRef.of(a.getHeroImage());
            result.add(new AdminBusinessArea(a.getId(), a.getSortOrder(), a.getSlug(), a.getName(), a.getEyebrow(),
                    a.getTitle(), a.getLead(), a.getOverview(), banner == null ? null : banner.id(), banner,
                    hero == null ? null : hero.id(), hero, contents.get(i), linked.stream().map(Solution::getId).toList(),
                    linked.stream().map(s -> SolutionSummary.of(s, false)).toList(), a.isVisible(),
                    a.getCreatedAt(), a.getUpdatedAt()));
        }
        return result;
    }

    private static Summary summary(BusinessArea a) {
        return new Summary(a.getSlug(), a.getName().withFallback(), a.getLead().withFallback());
    }
}
