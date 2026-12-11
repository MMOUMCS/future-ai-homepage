package com.futureai.homepage.cases;

import com.futureai.homepage.admin.audit.AuditAction;
import com.futureai.homepage.admin.audit.AuditLogService;
import com.futureai.homepage.common.api.PageRequests;
import com.futureai.homepage.common.api.PageResponse;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.error.FormErrors;
import com.futureai.homepage.common.i18n.LocalizedText;
import com.futureai.homepage.common.text.Texts;
import com.futureai.homepage.media.ImageRef;
import com.futureai.homepage.media.MediaFile;
import com.futureai.homepage.media.MediaLookup;
import com.futureai.homepage.solution.Solution;
import com.futureai.homepage.solution.SolutionLinks;
import com.futureai.homepage.solution.SolutionSummary;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 구축사례 화면: 분류와 사업실적 */
@Service
public class CaseService {

    private static final String AUDIT_TYPE = "PROJECT_CASE";

    public record CategoryResponse(String code, String tag, LocalizedText name, LocalizedText description,
                                   int sortOrder) {
        static CategoryResponse of(CaseCategory c, boolean publicView) {
            return new CategoryResponse(c.getCode(), c.getTag(),
                    publicView ? c.getName().withFallback() : c.getName(),
                    publicView ? c.getDescription().withFallback() : c.getDescription(), c.getSortOrder());
        }
    }

    public record CategoryForm(String tag, LocalizedText name, LocalizedText description) {
    }

    public record AdminCase(Long id, String categoryCode, int year, LocalizedText client, LocalizedText title,
                            LocalizedText summary, LocalizedText description, LocalizedText period,
                            LocalizedText field, Long imageId, ImageRef image, boolean major, int sortOrder,
                            List<Long> solutionIds, List<SolutionSummary> solutions, boolean visible,
                            Instant createdAt, Instant updatedAt) {
    }

    public record PublicCase(Long id, String categoryCode, int year, LocalizedText client, LocalizedText title,
                             LocalizedText summary, LocalizedText description, LocalizedText period,
                             LocalizedText field, ImageRef image, boolean major, List<SolutionSummary> solutions) {
    }

    private final CaseCategoryRepository categoryRepository;
    private final ProjectCaseRepository repository;
    private final SolutionLinks links;
    private final MediaLookup mediaLookup;
    private final AuditLogService auditLogService;
    private final Clock clock;

    public CaseService(CaseCategoryRepository categoryRepository, ProjectCaseRepository repository,
                       SolutionLinks links, MediaLookup mediaLookup, AuditLogService auditLogService, Clock clock) {
        this.categoryRepository = categoryRepository;
        this.repository = repository;
        this.links = links;
        this.mediaLookup = mediaLookup;
        this.auditLogService = auditLogService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> categories(boolean publicView) {
        return categoryRepository.findAllByOrderBySortOrder().stream()
                .map(c -> CategoryResponse.of(c, publicView)).toList();
    }

    @Transactional
    public CategoryResponse updateCategory(String code, CategoryForm form) {
        CaseCategory category = categoryRepository.findById(code)
                .orElseThrow(() -> ApiException.notFound("분류를 찾을 수 없습니다."));
        FormErrors errors = new FormErrors();
        String tag = errors.text("tag", form.tag(), 50, true);
        LocalizedText name = errors.lt("name", form.name(), 100, true);
        LocalizedText description = errors.lt("description", form.description(), 200, false);
        errors.throwIfAny();
        category.update(tag, name, description, Instant.now(clock));
        auditLogService.record(AuditAction.UPDATE, "CASE_CATEGORY", code);
        return CategoryResponse.of(category, false);
    }

    @Transactional(readOnly = true)
    public List<PublicCase> publicList(String category, boolean majorOnly) {
        List<ProjectCase> cases = repository.findPublic(Texts.trimToEmpty(category), majorOnly);
        Map<Long, List<Solution>> solutions = links.find(SolutionLinks.Table.PROJECT_CASE,
                cases.stream().map(ProjectCase::getId).toList(), true);
        return cases.stream().map(c -> new PublicCase(c.getId(), c.getCategoryCode(), c.getYear(),
                fb(c.getClient()), fb(c.getTitle()), fb(c.getSummary()), fb(c.getDescription()), fb(c.getPeriod()),
                fb(c.getField()), ImageRef.publicOf(c.getImage()), c.isMajor(),
                solutions.getOrDefault(c.getId(), List.of()).stream().map(s -> SolutionSummary.of(s, true)).toList()))
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminCase> adminList(String category, Integer year, String q, int page, int size) {
        Page<ProjectCase> result = repository.search(Texts.trimToEmpty(category), year == null ? 0 : year,
                Texts.likeKeyword(q), PageRequests.of(page, size, Sort.unsorted()));
        List<AdminCase> items = toAdmin(result.getContent());
        return new PageResponse<>(items, result.getNumber(), result.getSize(), result.getTotalElements(),
                result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public AdminCase adminGet(Long id) {
        return toAdmin(List.of(get(id))).getFirst();
    }

    @Transactional
    public AdminCase create(CaseForm form) {
        Instant now = Instant.now(clock);
        ProjectCase projectCase = new ProjectCase(now);
        List<Long> solutionIds = apply(projectCase, form, now);
        repository.save(projectCase);
        links.replace(SolutionLinks.Table.PROJECT_CASE, projectCase.getId(), solutionIds);
        auditLogService.record(AuditAction.CREATE, AUDIT_TYPE, projectCase.getId());
        return toAdmin(List.of(projectCase)).getFirst();
    }

    @Transactional
    public AdminCase update(Long id, CaseForm form) {
        ProjectCase projectCase = get(id);
        links.replace(SolutionLinks.Table.PROJECT_CASE, id, apply(projectCase, form, Instant.now(clock)));
        auditLogService.record(AuditAction.UPDATE, AUDIT_TYPE, id);
        return toAdmin(List.of(projectCase)).getFirst();
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(get(id));
        auditLogService.record(AuditAction.DELETE, AUDIT_TYPE, id);
    }

    private ProjectCase get(Long id) {
        return repository.findById(id).orElseThrow(() -> ApiException.notFound("구축사례를 찾을 수 없습니다."));
    }

    /** 값을 검사해 엔티티에 넣고, 연결할 솔루션 id를 돌려준다. */
    private List<Long> apply(ProjectCase c, CaseForm form, Instant now) {
        FormErrors errors = new FormErrors();
        String category = Texts.trimToEmpty(form.categoryCode());
        if (category.isEmpty() || !categoryRepository.existsById(category)) {
            errors.add("categoryCode", "분류를 골라 주세요.");
        }
        LocalizedText client = errors.lt("client", form.client(), 100, false);
        LocalizedText title = errors.lt("title", form.title(), 200, true);
        LocalizedText summary = errors.lt("summary", form.summary(), 300, false);
        LocalizedText description = errors.lt("description", form.description(), 2000, false);
        LocalizedText period = errors.lt("period", form.period(), 100, false);
        LocalizedText field = errors.lt("field", form.field(), 100, false);
        MediaFile image = mediaLookup.optional(form.imageId(), "imageId", errors);
        List<Long> solutionIds = new ArrayList<>(new LinkedHashSet<>(
                form.solutionIds() == null ? List.of() : form.solutionIds()));
        if (!links.missing(solutionIds).isEmpty()) {
            errors.add("solutionIds", "없는 솔루션이 들어 있습니다.");
        }
        errors.throwIfAny();
        c.update(new ProjectCase.Values(category, form.year(), client, title, summary, description, period, field,
                image, Boolean.TRUE.equals(form.major()), form.sortOrder() == null ? 0 : form.sortOrder(),
                form.visible()), now);
        return solutionIds;
    }

    private List<AdminCase> toAdmin(List<ProjectCase> cases) {
        Map<Long, List<Solution>> solutions = links.find(SolutionLinks.Table.PROJECT_CASE,
                cases.stream().map(ProjectCase::getId).toList(), false);
        return cases.stream().map(c -> {
            List<Solution> linked = solutions.getOrDefault(c.getId(), List.of());
            ImageRef image = ImageRef.of(c.getImage());
            return new AdminCase(c.getId(), c.getCategoryCode(), c.getYear(), c.getClient(), c.getTitle(),
                    c.getSummary(), c.getDescription(), c.getPeriod(), c.getField(),
                    image == null ? null : image.id(), image, c.isMajor(), c.getSortOrder(),
                    linked.stream().map(Solution::getId).toList(),
                    linked.stream().map(s -> SolutionSummary.of(s, false)).toList(), c.isVisible(),
                    c.getCreatedAt(), c.getUpdatedAt());
        }).toList();
    }

    /** 빈 값(국문도 없음)은 null, 그 밖에는 영문을 국문으로 채운다. */
    private static LocalizedText fb(LocalizedText text) {
        return text.ko().isEmpty() ? null : text.withFallback();
    }
}
