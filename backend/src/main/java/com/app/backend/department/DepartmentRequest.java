package com.app.backend.department;

import jakarta.validation.constraints.NotBlank;

public record DepartmentRequest(@NotBlank String name) {
}
