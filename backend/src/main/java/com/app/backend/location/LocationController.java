package com.app.backend.location;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping
    public List<LocationDTO> getLocations() {
        return locationService.getLocations();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public LocationDTO createLocation(@Valid @RequestBody LocationRequest request) {
        return locationService.create(request);
    }

    @PutMapping("{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public LocationDTO updateLocation(@PathVariable Integer id, @Valid @RequestBody LocationRequest request) {
        return locationService.update(id, request);
    }

    @DeleteMapping("{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteLocation(@PathVariable Integer id,
                               @RequestParam(required = false) Integer reassignTo) {
        locationService.delete(id, reassignTo);
    }
}
