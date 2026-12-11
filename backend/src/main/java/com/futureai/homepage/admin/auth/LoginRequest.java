package com.futureai.homepage.admin.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank(message = "아이디를 입력해 주세요.") @Size(max = 50) String username,
        @NotBlank(message = "비밀번호를 입력해 주세요.") @Size(max = 100) String password) {
}
