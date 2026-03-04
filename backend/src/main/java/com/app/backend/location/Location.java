package com.app.backend.location;

import jakarta.persistence.*;

@Entity
@Table(name = "location",
        uniqueConstraints = @UniqueConstraint(name = "location_name_unique", columnNames = "name"),
        indexes = {@Index(name = "location_name_idx", columnList = "name")})
public class Location {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private String name;

    public Location() {
    }

    public Location(String name) {
        this.name = name;
    }

    public Integer getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
