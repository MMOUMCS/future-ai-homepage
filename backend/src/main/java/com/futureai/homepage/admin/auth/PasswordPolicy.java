package com.futureai.homepage.admin.auth;

import java.util.Optional;

/** 관리자 비밀번호 규칙: 10~100자, 영문·숫자·특수문자를 모두 포함. */
public final class PasswordPolicy {

    public static final int MIN_LENGTH = 10;
    public static final int MAX_LENGTH = 100;

    private PasswordPolicy() {
    }

    /** 규칙을 어기면 사용자에게 보여줄 메시지를, 지키면 empty를 돌려준다. */
    public static Optional<String> violation(String password) {
        if (password == null || password.length() < MIN_LENGTH || password.length() > MAX_LENGTH) {
            return Optional.of("비밀번호는 " + MIN_LENGTH + "자 이상 " + MAX_LENGTH + "자 이하여야 합니다.");
        }
        boolean letter = password.chars().anyMatch(c -> (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'));
        boolean digit = password.chars().anyMatch(Character::isDigit);
        boolean special = password.chars().anyMatch(c -> !Character.isLetterOrDigit(c) && !Character.isWhitespace(c));
        if (!(letter && digit && special)) {
            return Optional.of("비밀번호에는 영문, 숫자, 특수문자가 모두 들어가야 합니다.");
        }
        return Optional.empty();
    }
}
