package com.app.backend.customer;

import org.springframework.stereotype.Component;

import java.util.function.Function;

@Component
public class CustomerDTOMapper implements Function<Customer, CustomerDTO> {

    @Override
    public CustomerDTO apply(Customer customer) {
        return new CustomerDTO(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.getGender(),
                customer.getAge(),
                customer.getRole().name(),
                customer.getUsername(),
                customer.getProfileImageId(),
                customer.getDepartment() == null ? null : customer.getDepartment().getId(),
                customer.getDepartment() == null ? null : customer.getDepartment().getName(),
                customer.getLocation() == null ? null : customer.getLocation().getId(),
                customer.getLocation() == null ? null : customer.getLocation().getName()
        );
    }
}
