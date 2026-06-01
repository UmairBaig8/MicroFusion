package com.microuis.shell.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.HashMap;

@RestController
@RequestMapping("/api/registry")
public class RegistryController {

    @Value("${app.registry.stale-threshold-ms:30000}")
    private long staleThresholdMs;

    @Value("${app.registry.online-threshold-ms:15000}")
    private long onlineThresholdMs;

    record ServiceInfo(String name, String url, String apiPrefix, String uiUrl, long lastHeartbeat) {}
    record RegisterRequest(String name, String url, String apiPrefix, String uiUrl) {}

    private final Map<String, ServiceInfo> registry = new ConcurrentHashMap<>();

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody RegisterRequest req) {
        registry.put(req.name(), new ServiceInfo(
            req.name(), req.url(), req.apiPrefix(), req.uiUrl(), System.currentTimeMillis()));
        return Map.of("status", "registered", "name", req.name());
    }

    @PostMapping("/heartbeat/{name}")
    public Map<String, Object> heartbeat(@PathVariable String name, @RequestBody(required = false) RegisterRequest body) {
        ServiceInfo info = registry.get(name);
        if (info != null) {
            registry.put(name, new ServiceInfo(name, info.url(), info.apiPrefix(),
                info.uiUrl(), System.currentTimeMillis()));
        } else if (body != null) {
            registry.put(body.name(), new ServiceInfo(
                body.name(), body.url(), body.apiPrefix(), body.uiUrl(), System.currentTimeMillis()));
        }
        return Map.of("status", "ok");
    }

    @GetMapping("/services")
    public List<Map<String, Object>> services() {
        long now = System.currentTimeMillis();
        registry.values().removeIf(s -> now - s.lastHeartbeat() > staleThresholdMs);
        return registry.values().stream().map(s -> {
            Map<String, Object> m = new HashMap<>();
            m.put("name", s.name());
            m.put("url", s.url());
            m.put("apiPrefix", s.apiPrefix());
            m.put("uiUrl", s.uiUrl());
            m.put("online", now - s.lastHeartbeat() < onlineThresholdMs);
            return m;
        }).toList();
    }

    @GetMapping("/health")
    public String health() { return "OK"; }
}
