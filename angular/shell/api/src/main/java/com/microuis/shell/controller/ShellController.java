package com.microuis.shell.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import jakarta.annotation.PostConstruct;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@RestController
public class ShellController {

    record User(String name, String role, String id) {}
    record LoginRequest(String username, String password) {}
    record Remote(String key, String name, String url) {}

    @Value("${app.auth.username}")
    private String authUsername;

    @Value("${app.auth.password}")
    private String authPassword;

    @Value("${app.remotes.dashboard.url}")
    private String dashboardUrl;

    @Value("${app.remotes.settings.url}")
    private String settingsUrl;

    private Map<String, User> users;
    private List<Remote> remotes;

    private final Map<String, User> sessions = new ConcurrentHashMap<>();
    private String currentTheme = "light";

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
        User user = users.get(body.username());
        if (user == null || !authPassword.equals(body.password()))
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
        String token = UUID.randomUUID().toString();
        sessions.put(token, user);
        return ResponseEntity.ok(Map.of("token", token, "user", user));
    }

    @GetMapping("/api/me")
    public ResponseEntity<Map<String, Object>> me(@RequestHeader(value = "Authorization", required = false) String auth) {
        if (auth == null || !auth.startsWith("Bearer ")) return ResponseEntity.status(401).body(Map.of("error", "No token"));
        User user = sessions.get(auth.substring(7));
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Invalid token"));
        return ResponseEntity.ok(Map.of("user", user));
    }

    @GetMapping("/api/theme")
    public Map<String, String> getTheme() { return Map.of("mode", currentTheme); }

    @PutMapping("/api/theme")
    public Map<String, String> setTheme(@RequestBody Map<String, String> body) {
        currentTheme = body.getOrDefault("mode", "light");
        return Map.of("mode", currentTheme);
    }

    @GetMapping("/api/remotes")
    public List<Remote> listRemotes() { return remotes; }

    @GetMapping("/health")
    public String health() { return "OK"; }
}
