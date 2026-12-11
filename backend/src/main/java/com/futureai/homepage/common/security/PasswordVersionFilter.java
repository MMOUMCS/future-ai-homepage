package com.futureai.homepage.common.security;

import com.futureai.homepage.admin.account.AdminAccountRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.time.Instant;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * 비밀번호가 바뀌면 그 전에 로그인한 다른 세션을 끊는다.
 * 로그인할 때 세션에 저장한 비밀번호 변경 시각과 DB 값이 다르면 세션을 무효화해 401이 되게 한다.
 * SecurityConfig에서 보안 필터 체인에만 등록한다 (@Component로 만들면 서블릿 필터로도 중복 등록됨).
 */
public class PasswordVersionFilter extends OncePerRequestFilter {

    public static final String SESSION_ATTRIBUTE = "ADMIN_PASSWORD_CHANGED_AT";

    private final AdminAccountRepository accountRepository;

    public PasswordVersionFilter(AdminAccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/admin/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        HttpSession session = request.getSession(false);
        if (session != null && authentication != null && authentication.isAuthenticated()
                && session.getAttribute(SESSION_ATTRIBUTE) instanceof Instant loggedInVersion) {
            boolean stillValid = accountRepository.findByUsername(authentication.getName())
                    .map(account -> account.getPasswordChangedAt().equals(loggedInVersion))
                    .orElse(false);
            if (!stillValid) {
                session.invalidate();
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}
