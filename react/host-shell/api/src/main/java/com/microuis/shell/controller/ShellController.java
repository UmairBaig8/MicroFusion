package com.microuis.shell.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import jakarta.annotation.PostConstruct;
import java.util.*;

@RestController
public class ShellController {

    record User(String name, String role, String id) {}
    record LoginRequest(String username, String password) {}
    record Remote(String key, String name, String url) {}

    @Value("${app.auth.username}")
    private String authUsername;

    @Value("${app.auth.password}")
    private String authPassword;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.remotes.dashboard.url}")
    private String dashboardUrl;

    @Value("${app.remotes.settings.url}")
    private String settingsUrl;

    private Map<String, User> users;
    private List<Remote> remotes;

    @PostConstruct
    void init() {
        users = Map.of(authUsername, new User("Alice", "admin", "usr_1"));
        remotes = List.of(
            new Remote("mfeDashboard", "Dashboard", dashboardUrl),
            new Remote("mfeSettings", "Settings", settingsUrl)
        );
    }

    @PostMapping("/api/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest body) {
        if (!authPassword.equals(body.password())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        }
        User user = users.get(body.username());
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        return ResponseEntity.ok(Map.of("token", jwtSecret + "_" + UUID.randomUUID(), "user", user));
    }

    @GetMapping("/api/me")
    public Map<String, Object> me() {
        User user = users.get(authUsername);
        return Map.of("user", user != null ? user : Map.of());
    }

    @GetMapping("/api/remotes")
    public List<Remote> listRemotes() {
        return remotes;
    }

    @GetMapping("/health")
    public String health() { return "OK"; }
}
