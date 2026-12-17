package com.emre.kargotakip.notification;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "notifications", indexes = @Index(columnList = "status"))
public class Notification {

    static final int MAX_ATTEMPTS = 3;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20)
    private String trackingNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private NotificationChannel channel;

    @Column(nullable = false, length = 120)
    private String recipient;

    @Column(nullable = false, length = 500)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private NotificationStatus status;

    private int attempts;

    @Column(length = 255)
    private String lastError;

    @Column(nullable = false)
    private Instant createdAt;

    private Instant sentAt;

    protected Notification() {
    }

    public Notification(String trackingNumber, NotificationChannel channel, String recipient, String message) {
        this.trackingNumber = trackingNumber;
        this.channel = channel;
        this.recipient = recipient;
        this.message = message;
        this.status = NotificationStatus.PENDING;
        this.createdAt = Instant.now();
    }

    void markSent() {
        this.status = NotificationStatus.SENT;
        this.attempts++;
        this.sentAt = Instant.now();
        this.lastError = null;
    }

    void markAttemptFailed(String error) {
        this.attempts++;
        this.lastError = error;
        if (attempts >= MAX_ATTEMPTS) {
            this.status = NotificationStatus.FAILED;
        }
    }

    public Long getId() { return id; }
    public String getTrackingNumber() { return trackingNumber; }
    public NotificationChannel getChannel() { return channel; }
    public String getRecipient() { return recipient; }
    public String getMessage() { return message; }
    public NotificationStatus getStatus() { return status; }
    public int getAttempts() { return attempts; }
    public String getLastError() { return lastError; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getSentAt() { return sentAt; }
}
