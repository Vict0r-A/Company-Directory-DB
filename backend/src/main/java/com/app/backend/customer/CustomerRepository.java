package com.app.backend.customer;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Integer> {

    boolean existsCustomerByEmail(String email);

    Optional<Customer> findCustomerByEmail(String email);

    long countByDepartmentId(Integer departmentId);

    long countByLocationId(Integer locationId);

    // coalesce keeps the search value as text when no search term is provided.
    @Query("""
            select distinct c from Customer c
            left join fetch c.department
            left join fetch c.location
            where (lower(c.name) like concat('%', lower(coalesce(:name, '')), '%')
                    or lower(c.email) like concat('%', lower(coalesce(:name, '')), '%'))
              and (:departmentId is null or c.department.id = :departmentId)
              and (:locationId is null or c.location.id = :locationId)
            """)
    java.util.List<Customer> search(@Param("name") String name,
                                    @Param("departmentId") Integer departmentId,
                                    @Param("locationId") Integer locationId);

    java.util.List<Customer> findByDepartmentId(Integer departmentId);

    java.util.List<Customer> findByLocationId(Integer locationId);
}
