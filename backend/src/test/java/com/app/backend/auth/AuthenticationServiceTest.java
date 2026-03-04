package com.app.backend.auth;

import com.app.backend.customer.Customer;
import com.app.backend.customer.CustomerRepository;
import com.app.backend.customer.Gender;
import com.app.backend.customer.Role;
import com.app.backend.exception.RequestValidationException;
import com.app.backend.jwt.JWTService;
import com.app.backend.password.PasswordService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private JWTService jwtService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private PasswordService passwordService;

    @InjectMocks
    private AuthenticationService authenticationService;

    @Captor
    private ArgumentCaptor<Customer> customerCaptor;

    private Customer customer;

    @BeforeEach
    void setUp() {
        customer = new Customer("Test User", "test@example.com", "encoded-password", 25, Gender.MALE);
        customer.setRole(Role.STAFF);
        customer.setFailedLoginAttempts(0);
        customer.setLockoutUntil(null);
    }

    @Test
    void loginShouldIncreaseFailedAttemptsWhenPasswordIsWrong() {
        when(customerRepository.findCustomerByEmail("test@example.com")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () ->
                authenticationService.login(new AuthenticationRequest("test@example.com", "wrong-password")));

        verify(customerRepository).save(customerCaptor.capture());
        assertEquals(1, customerCaptor.getValue().getFailedLoginAttempts());
    }

    @Test
    void loginShouldLockAccountAfterFifthFailedAttempt() {
        customer.setFailedLoginAttempts(4);
        when(customerRepository.findCustomerByEmail("test@example.com")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () ->
                authenticationService.login(new AuthenticationRequest("test@example.com", "wrong-password")));

        verify(customerRepository).save(customerCaptor.capture());
        Customer savedCustomer = customerCaptor.getValue();
        assertEquals(0, savedCustomer.getFailedLoginAttempts());
        assertTrue(savedCustomer.getLockoutUntil() != null);
        assertTrue(savedCustomer.getLockoutUntil().isAfter(Instant.now().plus(2, ChronoUnit.MINUTES)));
    }

    @Test
    void loginShouldRejectWhileAccountIsLocked() {
        customer.setLockoutUntil(Instant.now().plus(2, ChronoUnit.MINUTES));
        when(customerRepository.findCustomerByEmail("test@example.com")).thenReturn(Optional.of(customer));

        assertThrows(RequestValidationException.class, () ->
                authenticationService.login(new AuthenticationRequest("test@example.com", "any-password")));

        verify(customerRepository, never()).save(customer);
    }

    @Test
    void loginShouldResetFailuresAndReturnTokenWhenPasswordIsCorrect() {
        customer.setFailedLoginAttempts(3);
        customer.setLockoutUntil(null);

        when(customerRepository.findCustomerByEmail("test@example.com")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("correct-password", "encoded-password")).thenReturn(true);
        when(jwtService.issueToken("test@example.com", "ROLE_STAFF")).thenReturn("jwt-token");

        AuthenticationResponse response =
                authenticationService.login(new AuthenticationRequest("test@example.com", "correct-password"));

        verify(customerRepository).save(customerCaptor.capture());
        Customer savedCustomer = customerCaptor.getValue();
        assertEquals(0, savedCustomer.getFailedLoginAttempts());
        assertNull(savedCustomer.getLockoutUntil());
        assertEquals("jwt-token", response.token());
    }
}
