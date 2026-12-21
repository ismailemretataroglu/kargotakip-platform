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

    public record NotificationResponse(String trackingNumber, NotificationChannel channel, String recipient, String message,
                                       NotificationStatus status, int attempts, Instant createdAt, Instant sentAt) {
    }

    @GetMapping
    public List<NotificationResponse> list(@RequestParam(required = false) String trackingNumber) {
        List<Notification> notifications = (trackingNumber == null || trackingNumber.isBlank())
                ? repository.findTop50ByOrderByCreatedAtDesc()
                : repository.findByTrackingNumberOrderByCreatedAtDesc(trackingNumber);
        return notifications.stream()
                .map(n -> new NotificationResponse(n.getTrackingNumber(), n.getChannel(), n.getRecipient(),
                        n.getMessage(), n.getStatus(), n.getAttempts(), n.getCreatedAt(), n.getSentAt()))
                .toList();
    }
}
