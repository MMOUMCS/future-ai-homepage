package com.futureai.homepage.common.web;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * 요청한 클라이언트 IP. server.forward-headers-strategy=framework 설정으로 Nginx가 보낸 X-Forwarded-For가
 * getRemoteAddr()에 반영된다. 백엔드 포트는 외부에 열지 않고 Nginx만 접근하게 해야 이 값을 믿을 수 있다.
 */
public final class ClientIp {

    private static final String UNKNOWN = "unknown";

    private ClientIp() {
    }

    public static String of(HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        return ip == null || ip.isBlank() ? UNKNOWN : ip;
    }

    public static String current() {
        RequestAttributes attributes = RequestContextHolder.getRequestAttributes();
        if (attributes instanceof ServletRequestAttributes servletAttributes) {
            return of(servletAttributes.getRequest());
        }
        return UNKNOWN;
    }
}
