package com.app.backend.department;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @GetMapping
    public List<DepartmentDTO> getDepartments() {
        return departmentService.getDepartments();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public DepartmentDTO createDepartment(@Valid @RequestBody DepartmentRequest request) {
        return departmentService.create(request);
    }

    @PutMapping("{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public DepartmentDTO updateDepartment(@PathVariable Integer id, @Valid @RequestBody DepartmentRequest request) {
        return departmentService.update(id, request);
    }

    @DeleteMapping("{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteDepartment(@PathVariable Integer id,
                                 @RequestParam(required = false) Integer reassignTo) {
        departmentService.delete(id, reassignTo);
    }
}
