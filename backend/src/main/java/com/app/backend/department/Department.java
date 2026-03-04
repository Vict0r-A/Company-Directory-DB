package com.app.backend.department;

import jakarta.persistence.*;

@Entity
@Table(name = "department",
        uniqueConstraints = @UniqueConstraint(name = "department_name_unique", columnNames = "name"),
        indexes = {@Index(name = "department_name_idx", columnList = "name")})
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private String name;

    public Department() {
    }

    public Department(String name) {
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
