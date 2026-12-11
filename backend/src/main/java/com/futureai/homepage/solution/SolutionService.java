package com.futureai.homepage.solution;

import static com.futureai.homepage.common.content.ContentSchema.list;
import static com.futureai.homepage.common.content.ContentSchema.lt;
import static com.futureai.homepage.common.content.ContentSchema.ltArea;
import static com.futureai.homepage.common.content.ContentSchema.ltList;
import static com.futureai.homepage.common.content.ContentSchema.root;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.SortOrders;
import com.futureai.homepage.common.content.ContentJson;
import com.futureai.homepage.common.content.ContentSchema;
import com.futureai.homepage.common.content.ContentValidator;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FormErrors;
import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.media.ImageRef;
import com.futureai.homepage.media.MediaFile;
import com.futureai.homepage.media.MediaLookup;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.node.ObjectNode;

@Service
public class SolutionService {

    private static final String AUDIT_TYPE = "SOLUTION";
    static final Pattern SLUG = Pattern.compile("^[a-z0-9-]{1,50}$");
    private static final Set<String> GROUPS = Set.of("DATA", "AI", "SERVICE");

    /** 솔루션 상세 화면의 목록형 항목 (OpenAPI SolutionContent). 구성도 그림은 코드에 고정. 이미지 칸은 없다. */
    public static final ContentSchema CONTENT = root(
            ltList("advantages", "도입 효과", 6, 100),
            list("features", "주요 기능", 6, lt("title", "기능명", 100).withRequired(),
                    ltArea("description", "설명", 500)),
            ltList("inputs", "입력 데이터", 10, 200),
            ltList("adminFeatures", "관리 기능", 10, 100),
            list("sequence", "처리 순서", 10, lt("name", "단계 이름", 100), ltList("steps", "세부 단계", 10, 100)),
            ltArea("linkageNote", "연계 설명", 500),
            ltArea("managedObjects", "관리 대상", 300));

    public record AdminSolution(Long id, int sortOrder, String slug, String name, String groupCode,
                                LocalizedText function, LocalizedText background, LocalizedText output,
                                LocalizedText performance, ObjectNode content, Long imageId, ImageRef image,
                                boolean visible, Instant createdAt, Instant updatedAt) {
    }

    public record PublicSolution(String slug, String name, String groupCode, LocalizedText function,
                                 LocalizedText background, LocalizedText output, LocalizedText performance,
                                 ObjectNode content, ImageRef image) {
    }

    private final SolutionRepository repository;
    private final SolutionLinks links;
    private final ContentJson contentJson;
    private final MediaLookup mediaLookup;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public SolutionService(SolutionRepository repository, SolutionLinks links, ContentJson contentJson,
                           MediaLookup mediaLookup, AuditLogService auditLogService, Clock clock) {
        this.repository = repository;
        this.links = links;
        this.contentJson = contentJson;
        this.mediaLookup = mediaLookup;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<SolutionSummary> publicList() {
        return repository.findVisible().stream().map(s -> SolutionSummary.of(s, true)).toList();
    }

    @Transactional(readOnly = true)
    public PublicSolution publicGet(String slug) {
        Solution s = repository.findVisibleBySlug(slug)
                .orElseThrow(() -> ApiException.notFound("솔루션을 찾을 수 없습니다."));
        return new PublicSolution(s.getSlug(), s.getName(), s.getGroupCode(), s.getFunction().withFallback(),
                s.getBackground().withFallback(), s.getOutput().withFallback(), s.getPerformance().withFallback(),
                contentJson.forPublic(s.getContent()), ImageRef.publicOf(s.getImage()));
    }

    @Transactional(readOnly = true)
    public List<AdminSolution> adminList() {
        List<Solution> all = repository.findAllOrdered();
        List<ObjectNode> contents = contentJson.forAdmin(all.stream().map(Solution::getContent).toList());
        return java.util.stream.IntStream.range(0, all.size())
                .mapToObj(i -> toAdmin(all.get(i), contents.get(i))).toList();
    }

    @Transactional(readOnly = true)
    public AdminSolution adminGet(Long id) {
        Solution s = get(id);
        return toAdmin(s, contentJson.forAdmin(s.getContent()));
    }

    @Transactional
    public AdminSolution create(SolutionForm form) {
        Instant now = Instant.now(clock);
        Solution solution = new Solution(repository.maxSortOrder() + 1, now);
        apply(solution, form, now);
        repository.save(solution);
        auditLogService.record(AuditAction.CREATE, AUDIT_TYPE, solution.getId());
        return adminGet(solution.getId());
    }

    @Transactional
    public AdminSolution update(Long id, SolutionForm form) {
        Solution solution = get(id);
        apply(solution, form, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return toAdmin(solution, contentJson.forAdmin(solution.getContent()));
    }

    @Transactional
    public void delete(Long id) {
        Solution solution = get(id);
        if (links.isLinked(id)) {
            throw ApiException.conflict("사업영역이나 구축사례에 연결된 솔루션은 삭제할 수 없습니다. 연결을 먼저 빼 주세요.");
        }
        repository.delete(solution);
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    @Transactional
    public void reorder(List<Long> ids) {
        List<Solution> all = repository.findAll();
        SortOrders.requireSameSet(ids, all.stream().map(Solution::getId).toList());
        Map<Long, Solution> byId = all.stream().collect(Collectors.toMap(Solution::getId, Function.identity()));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).changeSortOrder(i + 1);
        }
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, "order");
    }

    private Solution get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("솔루션을 찾을 수 없습니다."));
    }

    private void apply(Solution solution, SolutionForm form, Instant now) {
        FormErrors errors = new FormErrors();
        String slug = errors.text("slug", form.slug(), 50, true).toLowerCase();
        if (!slug.isEmpty() && !SLUG.matcher(slug).matches()) {
            errors.add("slug", "주소 이름은 영문 소문자, 숫자, -만 쓸 수 있습니다.");
        } else if (!slug.isEmpty() && (solution.getId() == null ? repository.existsBySlug(slug)
                : repository.existsBySlugAndIdNot(slug, solution.getId()))) {
            errors.add("slug", "이미 쓰고 있는 주소 이름입니다.");
        }
        String name = errors.text("name", form.name(), 50, true);
        String group = form.groupCode() == null ? "" : form.groupCode().strip();
        if (!GROUPS.contains(group)) {
            errors.add("groupCode", "분류를 골라 주세요.");
        }
        LocalizedText function = errors.lt("function", form.function(), 100, true);
        LocalizedText background = errors.lt("background", form.background(), 500, false);
        LocalizedText output = errors.lt("output", form.output(), 200, false);
        LocalizedText performance = errors.lt("performance", form.performance(), 200, false);
        MediaFile image = mediaLookup.optional(form.imageId(), "imageId", errors);
        errors.throwIfAny();
        ContentValidator.Result content = ContentValidator.validate(CONTENT, form.content(), "content");
        solution.update(new Solution.Values(slug, name, group, function, background, output, performance,
                contentJson.write(content.content()), image, form.visible()), now);
    }

    private static AdminSolution toAdmin(Solution s, ObjectNode content) {
        ImageRef image = ImageRef.of(s.getImage());
        return new AdminSolution(s.getId(), s.getSortOrder(), s.getSlug(), s.getName(), s.getGroupCode(),
                s.getFunction(), s.getBackground(), s.getOutput(), s.getPerformance(), content,
                image == null ? null : image.id(), image, s.isVisible(), s.getCreatedAt(), s.getUpdatedAt());
    }
}
