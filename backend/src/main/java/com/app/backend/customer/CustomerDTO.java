package com.app.backend.customer;

public record CustomerDTO(
        Integer id,
        String name,
        String email,
        Gender gender,
        Integer age,
        String role,
        String username,
        String profileImageId,
        Integer departmentId,
        String departmentName,
        Integer locationId,
        String locationName
) {
}
