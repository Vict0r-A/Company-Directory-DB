package com.app.backend.customer;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class BootstrapAdminConfig {

    public static final String FIXED_ADMIN_EMAIL = "admin@gmail.com";
    public static final String FIXED_ADMIN_PASSWORD = "admin";

    @Bean
    CommandLineRunner seedAdmin(CustomerRepository customerRepository,
                                PasswordEncoder passwordEncoder) {
        return args -> {
            // Ensure the fixed admin account always exists with admin role.
            Customer admin = customerRepository.findCustomerByEmail(FIXED_ADMIN_EMAIL).orElseGet(() -> {
                Customer seededAdmin = new Customer("Administrator", FIXED_ADMIN_EMAIL, passwordEncoder.encode(FIXED_ADMIN_PASSWORD), 30, Gender.MALE);
                seededAdmin.setRole(Role.ADMIN);
                return seededAdmin;
            });
            admin.setRole(Role.ADMIN);
            admin.setPassword(passwordEncoder.encode(FIXED_ADMIN_PASSWORD));
            admin.setEmail(FIXED_ADMIN_EMAIL);
            admin.setFailedLoginAttempts(0);
            admin.setLockoutUntil(null);
            customerRepository.save(admin);
        };
    }
}
