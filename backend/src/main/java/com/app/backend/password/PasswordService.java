package com.app.backend.password;

import com.app.backend.customer.Customer;
import com.app.backend.customer.BootstrapAdminConfig;
import com.app.backend.customer.CustomerRepository;
import com.app.backend.exception.RequestValidationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class PasswordService {

    private final CustomerRepository customerRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordEmailService passwordEmailService;

    public PasswordService(CustomerRepository customerRepository,
                           PasswordResetTokenRepository passwordResetTokenRepository,
                           PasswordEncoder passwordEncoder,
                           PasswordEmailService passwordEmailService) {
        this.customerRepository = customerRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordEmailService = passwordEmailService;
    }

    @Transactional
    public void requestPasswordReset(String email) {
        customerRepository.findCustomerByEmail(email).ifPresent(customer -> {
            if (BootstrapAdminConfig.FIXED_ADMIN_EMAIL.equalsIgnoreCase(customer.getEmail())) {
                throw new RequestValidationException("fixed admin password is immutable");
            }
            // Mark older active reset tokens as used before creating a new one.
            List<PasswordResetToken> activeTokens = passwordResetTokenRepository.findByCustomerAndUsedAtIsNull(customer);
            activeTokens.forEach(existing -> existing.setUsedAt(Instant.now()));
            if (!activeTokens.isEmpty()) {
                passwordResetTokenRepository.saveAll(activeTokens);
            }

            String rawToken = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
            PasswordResetToken passwordResetToken = new PasswordResetToken(
                    rawToken,
                    customer,
                    Instant.now().plus(30, ChronoUnit.MINUTES)
            );
            passwordResetTokenRepository.save(passwordResetToken);
            passwordEmailService.sendPasswordReset(customer.getEmail(), rawToken);
        });
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken passwordResetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new RequestValidationException("invalid or expired password reset token"));

        // Accept only one use valid tokens.
        if (passwordResetToken.getUsedAt() != null || passwordResetToken.isExpired()) {
            throw new RequestValidationException("invalid or expired password reset token");
        }

        Customer customer = passwordResetToken.getCustomer();
        if (BootstrapAdminConfig.FIXED_ADMIN_EMAIL.equalsIgnoreCase(customer.getEmail())) {
            throw new RequestValidationException("fixed admin password is immutable");
        }
        customer.setPassword(passwordEncoder.encode(newPassword));
        customer.setFailedLoginAttempts(0);
        customer.setLockoutUntil(null);
        customerRepository.save(customer);

        passwordResetToken.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(passwordResetToken);
    }
}
