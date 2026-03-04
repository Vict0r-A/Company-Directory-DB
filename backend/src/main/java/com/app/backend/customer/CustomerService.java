package com.app.backend.customer;

import com.app.backend.department.Department;
import com.app.backend.department.DepartmentRepository;
import com.app.backend.exception.DuplicateResourceException;
import com.app.backend.exception.RequestValidationException;
import com.app.backend.exception.ResourceNotFoundException;
import com.app.backend.location.Location;
import com.app.backend.location.LocationRepository;
import com.app.backend.storage.S3Buckets;
import com.app.backend.storage.S3Service;
import com.app.backend.storage.StoredObject;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URLConnection;
import java.util.List;
import java.util.UUID;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerDTOMapper customerDTOMapper;
    private final PasswordEncoder passwordEncoder;
    private final S3Service s3Service;
    private final S3Buckets s3Buckets;
    private final DepartmentRepository departmentRepository;
    private final LocationRepository locationRepository;

    public CustomerService(CustomerRepository customerRepository,
                           CustomerDTOMapper customerDTOMapper,
                           PasswordEncoder passwordEncoder,
                           S3Service s3Service,
                           S3Buckets s3Buckets,
                           DepartmentRepository departmentRepository,
                           LocationRepository locationRepository) {
        this.customerRepository = customerRepository;
        this.customerDTOMapper = customerDTOMapper;
        this.passwordEncoder = passwordEncoder;
        this.s3Service = s3Service;
        this.s3Buckets = s3Buckets;
        this.departmentRepository = departmentRepository;
        this.locationRepository = locationRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerDTO> getAllCustomers(String search, Integer departmentId, Integer locationId) {
        return customerRepository.search(search, departmentId, locationId)
                .stream()
                .map(customerDTOMapper)
                .toList();
    }

    public List<CustomerDTO> getAllCustomers() {
        return getAllCustomers(null, null, null);
    }

    @Transactional(readOnly = true)
    public CustomerDTO getCustomer(Integer customerId) {
        return customerRepository.findById(customerId)
                .map(customerDTOMapper)
                .orElseThrow(() -> new ResourceNotFoundException("customer with id [%s] not found".formatted(customerId)));
    }

    public String addCustomer(CustomerRegistrationRequest request) {
        if (customerRepository.existsCustomerByEmail(request.email())) {
            throw new DuplicateResourceException("email already taken");
        }

        Customer customer = new Customer(
                request.name(),
                request.email(),
                passwordEncoder.encode(request.password()),
                request.age(),
                request.gender()
        );
        customer.setRole(Role.STAFF);
        assignDepartmentAndLocation(customer, request.departmentId(), request.locationId());

        customerRepository.save(customer);
        return customer.getEmail();
    }

    public Customer createEmployee(CustomerRegistrationRequest request, Role role) {
        if (customerRepository.existsCustomerByEmail(request.email())) {
            throw new DuplicateResourceException("email already taken");
        }

        Customer customer = new Customer(
                request.name(),
                request.email(),
                passwordEncoder.encode(request.password()),
                request.age(),
                request.gender()
        );
        customer.setRole(role);
        assignDepartmentAndLocation(customer, request.departmentId(), request.locationId());
        return customerRepository.save(customer);
    }

    public void deleteCustomerById(Integer customerId, String actorEmail, boolean isAdmin) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("customer with id [%s] not found".formatted(customerId)));
        // An admin must not delete their own account.
        if (isAdmin && customer.getEmail().equalsIgnoreCase(actorEmail)) {
            throw new RequestValidationException("admin users cannot delete their own account");
        }
        enforceSelfOrAdmin(actorEmail, isAdmin, customer);
        if (BootstrapAdminConfig.FIXED_ADMIN_EMAIL.equalsIgnoreCase(customer.getEmail())) {
            throw new RequestValidationException("fixed admin account cannot be deleted");
        }
        customerRepository.delete(customer);
    }

    public void updateCustomer(Integer customerId, CustomerUpdateRequest updateRequest, String actorEmail, boolean isAdmin) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("customer with id [%s] not found".formatted(customerId)));
        enforceSelfOrAdmin(actorEmail, isAdmin, customer);

        boolean changes = false;

        if (updateRequest.name() != null && !updateRequest.name().isBlank() && !updateRequest.name().equals(customer.getName())) {
            customer.setName(updateRequest.name());
            changes = true;
        }

        if (updateRequest.age() != null && !updateRequest.age().equals(customer.getAge())) {
            customer.setAge(updateRequest.age());
            changes = true;
        }

        if (updateRequest.gender() != null && !updateRequest.gender().equals(customer.getGender())) {
            customer.setGender(updateRequest.gender());
            changes = true;
        }

        if (updateRequest.email() != null && !updateRequest.email().equals(customer.getEmail())) {
            if (BootstrapAdminConfig.FIXED_ADMIN_EMAIL.equalsIgnoreCase(customer.getEmail())) {
                throw new RequestValidationException("fixed admin username is immutable");
            }
            if (customerRepository.existsCustomerByEmail(updateRequest.email())) {
                throw new DuplicateResourceException("email already taken");
            }
            customer.setEmail(updateRequest.email());
            changes = true;
        }

        if (updateRequest.departmentId() != null) {
            Department department = departmentRepository.findById(updateRequest.departmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("department with id [%s] not found".formatted(updateRequest.departmentId())));
            if (customer.getDepartment() == null || !customer.getDepartment().getId().equals(department.getId())) {
                customer.setDepartment(department);
                changes = true;
            }
        }

        if (updateRequest.locationId() != null) {
            Location location = locationRepository.findById(updateRequest.locationId())
                    .orElseThrow(() -> new ResourceNotFoundException("location with id [%s] not found".formatted(updateRequest.locationId())));
            if (customer.getLocation() == null || !customer.getLocation().getId().equals(location.getId())) {
                customer.setLocation(location);
                changes = true;
            }
        }

        if (!changes) {
            throw new RequestValidationException("no data changes found");
        }

        customerRepository.save(customer);
    }

    public void uploadCustomerProfileImage(Integer customerId, MultipartFile file, String actorEmail, boolean isAdmin) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("customer with id [%s] not found".formatted(customerId)));
        enforceSelfOrAdmin(actorEmail, isAdmin, customer);

        try {
            String profileImageId = UUID.randomUUID().toString();
            String objectKey = "profile-images/%s/%s".formatted(customerId, profileImageId);
            s3Service.putObject(s3Buckets.getCustomer(), objectKey, file.getBytes(), file.getContentType());
            customer.setProfileImageId(profileImageId);
            customerRepository.save(customer);
        } catch (IOException ioException) {
            throw new RuntimeException("failed to upload profile image", ioException);
        }
    }

    public void deleteCustomerProfileImage(Integer customerId, String actorEmail, boolean isAdmin) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("customer with id [%s] not found".formatted(customerId)));
        enforceSelfOrAdmin(actorEmail, isAdmin, customer);

        if (customer.getProfileImageId() == null || customer.getProfileImageId().isBlank()) {
            throw new ResourceNotFoundException("customer with id [%s] profile image not found".formatted(customerId));
        }

        String objectKey = "profile-images/%s/%s".formatted(customerId, customer.getProfileImageId());
        s3Service.deleteObject(s3Buckets.getCustomer(), objectKey);
        customer.setProfileImageId(null);
        customerRepository.save(customer);
    }

    public StoredObject getCustomerProfileImage(Integer customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("customer with id [%s] not found".formatted(customerId)));

        if (customer.getProfileImageId() == null || customer.getProfileImageId().isBlank()) {
            throw new ResourceNotFoundException("customer with id [%s] profile image not found".formatted(customerId));
        }

        String objectKey = "profile-images/%s/%s".formatted(customerId, customer.getProfileImageId());
        StoredObject storedObject = s3Service.getObject(s3Buckets.getCustomer(), objectKey);
        String resolvedContentType = storedObject.contentType();
        if (resolvedContentType == null || resolvedContentType.isBlank()) {
            try {
                resolvedContentType = URLConnection.guessContentTypeFromStream(new ByteArrayInputStream(storedObject.bytes()));
            } catch (IOException ignored) {
                resolvedContentType = null;
            }
        }
        if (resolvedContentType == null || resolvedContentType.isBlank()) {
            resolvedContentType = "image/jpeg";
        }
        return new StoredObject(storedObject.bytes(), resolvedContentType);
    }

    public void reassignDepartment(Integer fromDepartmentId, Integer toDepartmentId) {
        Department targetDepartment = departmentRepository.findById(toDepartmentId)
                .orElseThrow(() -> new ResourceNotFoundException("department with id [%s] not found".formatted(toDepartmentId)));

        // Move all members to the new department before delete.
        customerRepository.findByDepartmentId(fromDepartmentId).forEach(customer -> customer.setDepartment(targetDepartment));
        customerRepository.flush();
    }

    public void reassignLocation(Integer fromLocationId, Integer toLocationId) {
        Location targetLocation = locationRepository.findById(toLocationId)
                .orElseThrow(() -> new ResourceNotFoundException("location with id [%s] not found".formatted(toLocationId)));

        // Move all members to the new location before delete.
        customerRepository.findByLocationId(fromLocationId).forEach(customer -> customer.setLocation(targetLocation));
        customerRepository.flush();
    }

    private void assignDepartmentAndLocation(Customer customer, Integer departmentId, Integer locationId) {
        if (departmentId != null) {
            Department department = departmentRepository.findById(departmentId)
                    .orElseThrow(() -> new ResourceNotFoundException("department with id [%s] not found".formatted(departmentId)));
            customer.setDepartment(department);
        }

        if (locationId != null) {
            Location location = locationRepository.findById(locationId)
                    .orElseThrow(() -> new ResourceNotFoundException("location with id [%s] not found".formatted(locationId)));
            customer.setLocation(location);
        }
    }

    private void enforceSelfOrAdmin(String actorEmail, boolean isAdmin, Customer targetCustomer) {
        // Staff users can edit only their own profile.
        if (!isAdmin && !targetCustomer.getEmail().equalsIgnoreCase(actorEmail)) {
            throw new RequestValidationException("you can only modify your own employee profile");
        }
    }
}
