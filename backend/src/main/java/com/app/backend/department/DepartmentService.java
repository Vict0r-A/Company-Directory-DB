package com.app.backend.department;

import com.app.backend.customer.CustomerRepository;
import com.app.backend.customer.CustomerService;
import com.app.backend.exception.DuplicateResourceException;
import com.app.backend.exception.RequestValidationException;
import com.app.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final CustomerRepository customerRepository;
    private final CustomerService customerService;

    public DepartmentService(DepartmentRepository departmentRepository,
                             CustomerRepository customerRepository,
                             CustomerService customerService) {
        this.departmentRepository = departmentRepository;
        this.customerRepository = customerRepository;
        this.customerService = customerService;
    }

    public List<DepartmentDTO> getDepartments() {
        return departmentRepository.findAll().stream()
                .map(department -> new DepartmentDTO(
                        department.getId(),
                        department.getName(),
                        customerRepository.countByDepartmentId(department.getId())
                ))
                .toList();
    }

    public DepartmentDTO create(DepartmentRequest request) {
        if (departmentRepository.existsByNameIgnoreCase(request.name())) {
            throw new DuplicateResourceException("department already exists");
        }

        Department department = departmentRepository.save(new Department(request.name()));
        return new DepartmentDTO(department.getId(), department.getName(), 0);
    }

    public DepartmentDTO update(Integer id, DepartmentRequest request) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("department with id [%s] not found".formatted(id)));

        if (department.getName().equalsIgnoreCase(request.name())) {
            throw new RequestValidationException("no data changes found");
        }

        if (departmentRepository.existsByNameIgnoreCase(request.name())) {
            throw new DuplicateResourceException("department already exists");
        }

        department.setName(request.name());
        departmentRepository.save(department);
        return new DepartmentDTO(department.getId(), department.getName(), customerRepository.countByDepartmentId(id));
    }

    public void delete(Integer id, Integer reassignTo) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("department with id [%s] not found".formatted(id)));

        long memberCount = customerRepository.countByDepartmentId(id);
        if (memberCount > 0) {
            if (reassignTo == null) {
                throw new RequestValidationException("department has %s assigned employees. reassign required before delete".formatted(memberCount));
            }
            if (reassignTo.equals(id)) {
                throw new RequestValidationException("cannot reassign employees to the same department");
            }
            customerService.reassignDepartment(id, reassignTo);
        }

        departmentRepository.delete(department);
    }
}
