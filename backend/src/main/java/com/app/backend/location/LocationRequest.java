package com.app.backend.location;

import jakarta.validation.constraints.NotBlank;

public record LocationRequest(@NotBlank String name) {
}
