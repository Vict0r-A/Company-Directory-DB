package com.app.backend.customer;

import jakarta.validation.constraints.*;

public record CustomerRegistrationRequest(
        @NotBlank String name,
        @Email @NotBlank String email,
        @Size(min = 6, max = 72) String password,
        @Min(1) @Max(120) Integer age,
        @NotNull Gender gender,
        Integer departmentId,
        Integer locationId
) {
}
