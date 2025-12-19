package com.example.taskmanager.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data // Génère Getters, Setters, toString automatiquement via Lombok
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String status; // "TODO" ou "DONE"

    // Constructeur par défaut nécessaire pour JPA
    public Task() {}

    public Task(String title, String status) {
        this.title = title;
        this.status = status;
    }
}