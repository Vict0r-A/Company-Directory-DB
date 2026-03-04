package com.app.backend.auth;

import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        String currentPassword,
        @Size(min = 6, max = 72) String newPassword
) {
}
