package com.app.backend.customer;

import jakarta.validation.constraints.*;

public record CustomerUpdateRequest(
        String name,
        @Email String email,
        @Min(1) @Max(120) Integer age,
        Gender gender,
        Integer departmentId,
        Integer locationId
) {
}
