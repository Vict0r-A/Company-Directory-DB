package com.app.backend.exception;

import org.springframework.http.HttpStatus;

import java.time.Instant;

public record ApiError(
        String message,
        HttpStatus status,
        Instant timestamp
) {
}
