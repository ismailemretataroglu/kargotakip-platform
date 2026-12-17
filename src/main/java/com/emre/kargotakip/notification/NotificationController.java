package com.emre.kargotakip.notification;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository repository;

    public NotificationController(NotificationRepository repository) {
        this.repository = repository;
    }

    public record NotificationResponse(NotificationChannel channel, String recipient, String message,
                                       NotificationStatus status, int attempts, Instant createdAt, Instant sentAt) {
    }

    @GetMapping
    public List<NotificationResponse> byTrackingNumber(@RequestParam String trackingNumber) {
        return repository.findByTrackingNumberOrderByCreatedAtDesc(trackingNumber).stream()
                .map(n -> new NotificationResponse(n.getChannel(), n.getRecipient(), n.getMessage(),
                        n.getStatus(), n.getAttempts(), n.getCreatedAt(), n.getSentAt()))
                .toList();
    }
}
