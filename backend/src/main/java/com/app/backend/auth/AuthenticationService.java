package com.app.backend.auth;

import com.app.backend.customer.Customer;
import com.app.backend.customer.BootstrapAdminConfig;
import com.app.backend.customer.CustomerRepository;
import com.app.backend.exception.RequestValidationException;
import com.app.backend.jwt.JWTService;
import com.app.backend.password.PasswordService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.Principal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class AuthenticationService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCK_MINUTES = 3;

    private final CustomerRepository customerRepository;
    private final JWTService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final PasswordService passwordService;

    public AuthenticationService(CustomerRepository customerRepository,
                                 JWTService jwtService,
                                 PasswordEncoder passwordEncoder,
                                 PasswordService passwordService) {
        this.customerRepository = customerRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.passwordService = passwordService;
    }

    public AuthenticationResponse login(AuthenticationRequest request) {
        Customer customer = customerRepository.findCustomerByEmail(request.username())
                .orElseThrow(() -> new BadCredentialsException("invalid username or password"));

        // Stop login while the account is temporarily locked.
        if (customer.getLockoutUntil() != null && Instant.now().isBefore(customer.getLockoutUntil())) {
            throw new RequestValidationException("account locked. try again after 3 minutes");
        }

        if (!passwordEncoder.matches(request.password(), customer.getPassword())) {
            // Count failed logins and lock the account after the limit is reached.
            int failedAttempts = customer.getFailedLoginAttempts() + 1;
            customer.setFailedLoginAttempts(failedAttempts);
            if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
                customer.setLockoutUntil(Instant.now().plus(LOCK_MINUTES, ChronoUnit.MINUTES));
                customer.setFailedLoginAttempts(0);
            }
            customerRepository.save(customer);
            throw new BadCredentialsException("invalid username or password");
        }

        customer.setFailedLoginAttempts(0);
        customer.setLockoutUntil(null);
        customerRepository.save(customer);

        String jwtToken = jwtService.issueToken(customer.getEmail(), "ROLE_" + customer.getRole().name());
        return new AuthenticationResponse(jwtToken);
    }

    public void forgotPassword(String email) {
        passwordService.requestPasswordReset(email);
    }

    public void resetPassword(String token, String newPassword) {
        passwordService.resetPassword(token, newPassword);
    }

    public void changePassword(Principal principal, ChangePasswordRequest request) {
        Customer customer = customerRepository.findCustomerByEmail(principal.getName())
                .orElseThrow(() -> new RequestValidationException("current account not found"));

        // Keep the fixed admin credentials unchanged for support access.
        if (BootstrapAdminConfig.FIXED_ADMIN_EMAIL.equalsIgnoreCase(customer.getEmail())) {
            throw new RequestValidationException("fixed admin password is immutable");
        }

        if (!passwordEncoder.matches(request.currentPassword(), customer.getPassword())) {
            throw new RequestValidationException("current password is incorrect");
        }

        if (passwordEncoder.matches(request.newPassword(), customer.getPassword())) {
            throw new RequestValidationException("new password must be different from current password");
        }

        customer.setPassword(passwordEncoder.encode(request.newPassword()));
        customerRepository.save(customer);
    }
}
