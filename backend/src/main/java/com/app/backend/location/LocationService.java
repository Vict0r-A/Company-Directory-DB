package com.app.backend.location;

import com.app.backend.customer.CustomerRepository;
import com.app.backend.customer.CustomerService;
import com.app.backend.exception.DuplicateResourceException;
import com.app.backend.exception.RequestValidationException;
import com.app.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LocationService {

    private final LocationRepository locationRepository;
    private final CustomerRepository customerRepository;
    private final CustomerService customerService;

    public LocationService(LocationRepository locationRepository,
                           CustomerRepository customerRepository,
                           CustomerService customerService) {
        this.locationRepository = locationRepository;
        this.customerRepository = customerRepository;
        this.customerService = customerService;
    }

    public List<LocationDTO> getLocations() {
        return locationRepository.findAll().stream()
                .map(location -> new LocationDTO(
                        location.getId(),
                        location.getName(),
                        customerRepository.countByLocationId(location.getId())
                ))
                .toList();
    }

    public LocationDTO create(LocationRequest request) {
        if (locationRepository.existsByNameIgnoreCase(request.name())) {
            throw new DuplicateResourceException("location already exists");
        }

        Location location = locationRepository.save(new Location(request.name()));
        return new LocationDTO(location.getId(), location.getName(), 0);
    }

    public LocationDTO update(Integer id, LocationRequest request) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("location with id [%s] not found".formatted(id)));

        if (location.getName().equalsIgnoreCase(request.name())) {
            throw new RequestValidationException("no data changes found");
        }

        if (locationRepository.existsByNameIgnoreCase(request.name())) {
            throw new DuplicateResourceException("location already exists");
        }

        location.setName(request.name());
        locationRepository.save(location);
        return new LocationDTO(location.getId(), location.getName(), customerRepository.countByLocationId(id));
    }

    public void delete(Integer id, Integer reassignTo) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("location with id [%s] not found".formatted(id)));

        long memberCount = customerRepository.countByLocationId(id);
        if (memberCount > 0) {
            if (reassignTo == null) {
                throw new RequestValidationException("location has %s assigned employees. reassign required before delete".formatted(memberCount));
            }
            if (reassignTo.equals(id)) {
                throw new RequestValidationException("cannot reassign employees to the same location");
            }
            customerService.reassignLocation(id, reassignTo);
        }

        locationRepository.delete(location);
    }
}
