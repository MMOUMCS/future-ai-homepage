package com.futureai.homepage.admin.auth;

import com.futureai.homepage.admin.account.AdminAccount;
import com.futureai.homepage.common.error.ApiException;
import com.futureai.homepage.common.security.PasswordVersionFilter;
import com.futureai.homepage.common.security.SecurityConfig;
import com.futureai.homepage.common.web.ClientIp;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/auth")
public class AdminAuthController {

    private final AdminAuthService authService;
    private final SecurityContextRepository securityContextRepository;
    private final CsrfTokenRepository csrfTokenRepository;

    public AdminAuthController(AdminAuthService authService, SecurityContextRepository securityContextRepository,
                               CsrfTokenRepository csrfTokenRepository) {
        this.authService = authService;
        this.securityContextRepository = securityContextRepository;
        this.csrfTokenRepository = csrfTokenRepository;
    }

    /** CSRF 토큰. 상태를 바꾸는 관리자 요청(로그인 포함)의 X-XSRF-TOKEN 헤더에 넣는다. 로그인 후에는 새로 받아야 한다. */
    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }

    @PostMapping("/login")
    public AdminMeResponse login(@Valid @RequestBody LoginRequest body, HttpServletRequest request,
                                 HttpServletResponse response) {
        AdminAuthService.LoginResult result = authService.login(body.username().trim(), body.password(),
                ClientIp.of(request), request.getHeader(HttpHeaders.USER_AGENT));

        switch (result.status()) {
            case FAILED -> throw new ApiException(HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 맞지 않습니다.");
            case LOCKED -> throw new ApiException(HttpStatus.LOCKED,
                    "로그인 실패가 반복되어 잠시 잠겼습니다. 잠시 후 다시 시도해 주세요.")
                    .with("lockedUntil", result.lockedUntil());
            case SUCCESS -> {
                // 세션 고정 공격 방지: 로그인하면 세션 ID를 바꾸고, CSRF 토큰도 새로 받게 한다
                request.getSession(true);
                request.changeSessionId();
                csrfTokenRepository.saveToken(null, request, response);

                AdminAccount account = result.account();
                SecurityContext context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                        account.getUsername(), null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + SecurityConfig.ROLE_ADMIN))));
                SecurityContextHolder.setContext(context);
                securityContextRepository.saveContext(context, request, response);
                request.getSession().setAttribute(PasswordVersionFilter.SESSION_ATTRIBUTE,
                        account.getPasswordChangedAt());
                return AdminMeResponse.from(account);
            }
        }
        throw new IllegalStateException("Unknown login result");
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public AdminMeResponse me(Principal principal) {
        return AdminMeResponse.from(authService.getAccount(principal.getName()));
    }

    /** 비밀번호를 바꾸면 지금 세션은 유지하고 다른 세션은 모두 로그아웃된다. */
    @PutMapping("/password")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody PasswordChangeRequest body, Principal principal,
                                               HttpServletRequest request) {
        AdminAccount account = authService.changePassword(principal.getName(), body.currentPassword(),
                body.newPassword());
        request.getSession().setAttribute(PasswordVersionFilter.SESSION_ATTRIBUTE, account.getPasswordChangedAt());
        return ResponseEntity.noContent().build();
    }
}
