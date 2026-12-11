package com.athenaeum.library.controller;

import com.athenaeum.library.model.Role;
import com.athenaeum.library.security.RequireRoles;
import com.athenaeum.library.service.ReportService;
import java.time.Instant;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "Athenaeum Online Library Management System (Java Spring Boot)",
                "timestamp", Instant.now().toString()
        );
    }

    @GetMapping("/reports/summary")
    @RequireRoles({Role.ADMIN, Role.STAFF})
    public Map<String, Object> summary() {
        return reportService.getSummaryReport();
    }
}
