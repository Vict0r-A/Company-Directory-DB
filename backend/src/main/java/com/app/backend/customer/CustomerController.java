package com.app.backend.customer;

import com.app.backend.jwt.JWTService;
import com.app.backend.storage.StoredObject;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("api/v1/customers")
public class CustomerController {

    private final CustomerService customerService;
    private final JWTService jwtService;

    public CustomerController(CustomerService customerService, JWTService jwtService) {
        this.customerService = customerService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public List<CustomerDTO> getCustomers(@RequestParam(required = false) String search,
                                          @RequestParam(required = false) Integer departmentId,
                                          @RequestParam(required = false) Integer locationId) {
        return customerService.getAllCustomers(search, departmentId, locationId);
    }

    @GetMapping("{customerId}")
    public CustomerDTO getCustomer(@PathVariable Integer customerId) {
        return customerService.getCustomer(customerId);
    }

    @PostMapping
    public ResponseEntity<Void> registerCustomer(@Valid @RequestBody CustomerRegistrationRequest request) {
        String customerEmail = customerService.addCustomer(request);
        String jwtToken = jwtService.issueToken(customerEmail, "ROLE_STAFF");
        return ResponseEntity.ok()
                .header(HttpHeaders.AUTHORIZATION, jwtToken)
                .build();
    }

    @PostMapping("/employees")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> createEmployee(@Valid @RequestBody CustomerRegistrationRequest request,
                                               @RequestParam(defaultValue = "STAFF") Role role) {
        Customer customer = customerService.createEmployee(request, role);
        String jwtToken = jwtService.issueToken(customer.getEmail(), "ROLE_" + customer.getRole().name());
        return ResponseEntity.ok()
                .header(HttpHeaders.AUTHORIZATION, jwtToken)
                .build();
    }

    @DeleteMapping("{customerId}")
    public void deleteCustomer(@PathVariable Integer customerId, Authentication authentication) {
        customerService.deleteCustomerById(customerId, authentication.getName(), hasAdminRole(authentication));
    }

    @PutMapping("{customerId}")
    public void updateCustomer(@PathVariable Integer customerId,
                               @Valid @RequestBody CustomerUpdateRequest updateRequest,
                               Authentication authentication) {
        customerService.updateCustomer(customerId, updateRequest, authentication.getName(), hasAdminRole(authentication));
    }

    @PostMapping(value = "{customerId}/profile-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public void uploadCustomerProfileImage(@PathVariable Integer customerId,
                                           @RequestParam("file") MultipartFile file,
                                           Authentication authentication) {
        customerService.uploadCustomerProfileImage(customerId, file, authentication.getName(), hasAdminRole(authentication));
    }

    @DeleteMapping("{customerId}/profile-image")
    public void deleteCustomerProfileImage(@PathVariable Integer customerId,
                                           Authentication authentication) {
        customerService.deleteCustomerProfileImage(customerId, authentication.getName(), hasAdminRole(authentication));
    }

    @GetMapping(value = "{customerId}/profile-image")
    public ResponseEntity<byte[]> getCustomerProfileImage(@PathVariable Integer customerId) {
        StoredObject storedObject = customerService.getCustomerProfileImage(customerId);
        MediaType mediaType = MediaType.parseMediaType(storedObject.contentType());
        return ResponseEntity.ok()
                .contentType(mediaType)
                .body(storedObject.bytes());
    }

    private boolean hasAdminRole(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }
}
