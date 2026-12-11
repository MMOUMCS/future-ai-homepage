package com.futureai.homepage.solution;

import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * 사업영역·구축사례와 솔루션의 연결 표(business_area_solution, project_case_solution)를 다룬다.
 * 표 이름·컬럼은 아래 상수만 쓰므로 외부 입력이 SQL에 들어가지 않는다.
 */
@Component
public class SolutionLinks {

    public enum Table {
        BUSINESS_AREA("business_area_solution", "business_area_id"),
        PROJECT_CASE("project_case_solution", "project_case_id");

        private final String table;
        private final String ownerColumn;

        Table(String table, String ownerColumn) {
            this.table = table;
            this.ownerColumn = ownerColumn;
        }
    }

    private final NamedParameterJdbcTemplate jdbc;
    private final SolutionRepository solutionRepository;

    public SolutionLinks(NamedParameterJdbcTemplate jdbc, SolutionRepository solutionRepository) {
        this.jdbc = jdbc;
        this.solutionRepository = solutionRepository;
    }

    /** 연결을 순서대로 통째로 바꾼다. */
    public void replace(Table t, Long ownerId, List<Long> solutionIds) {
        MapSqlParameterSource owner = new MapSqlParameterSource("owner", ownerId);
        jdbc.update("DELETE FROM " + t.table + " WHERE " + t.ownerColumn + " = :owner", owner);
        for (int i = 0; i < solutionIds.size(); i++) {
            jdbc.update("INSERT INTO " + t.table + " (" + t.ownerColumn + ", solution_id, sort_order) "
                            + "VALUES (:owner, :solution, :order)",
                    new MapSqlParameterSource(owner.getValues()).addValue("solution", solutionIds.get(i))
                            .addValue("order", i));
        }
    }

    /** 소유자 id → 연결된 솔루션 (순서대로). visibleOnly면 숨긴 솔루션은 뺀다. */
    public Map<Long, List<Solution>> find(Table t, Collection<Long> ownerIds, boolean visibleOnly) {
        if (ownerIds.isEmpty()) {
            return Map.of();
        }
        List<Map<String, Object>> rows = jdbc.queryForList("SELECT " + t.ownerColumn + " AS owner, solution_id FROM "
                        + t.table + " WHERE " + t.ownerColumn + " IN (:owners) ORDER BY sort_order",
                new MapSqlParameterSource("owners", ownerIds));
        Map<Long, Solution> solutions = solutionRepository.findAllById(
                        rows.stream().map(r -> ((Number) r.get("solution_id")).longValue()).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(Solution::getId, s -> s));
        Map<Long, List<Solution>> result = new LinkedHashMap<>();
        for (Map<String, Object> r : rows) {
            Solution s = solutions.get(((Number) r.get("solution_id")).longValue());
            if (s != null && (!visibleOnly || s.isVisible())) {
                result.computeIfAbsent(((Number) r.get("owner")).longValue(), k -> new java.util.ArrayList<>()).add(s);
            }
        }
        return result;
    }

    /** 이 솔루션을 연결한 곳이 있는지 */
    public boolean isLinked(Long solutionId) {
        MapSqlParameterSource p = new MapSqlParameterSource("id", solutionId);
        Integer count = jdbc.queryForObject("""
                SELECT (SELECT COUNT(*) FROM business_area_solution WHERE solution_id = :id)
                     + (SELECT COUNT(*) FROM project_case_solution WHERE solution_id = :id)
                """, p, Integer.class);
        return count != null && count > 0;
    }

    /** 없는 솔루션 id 목록 */
    public List<Long> missing(List<Long> ids) {
        if (ids.isEmpty()) {
            return List.of();
        }
        var found = solutionRepository.findAllById(ids).stream().map(Solution::getId).collect(Collectors.toSet());
        return ids.stream().filter(id -> !found.contains(id)).toList();
    }
}
