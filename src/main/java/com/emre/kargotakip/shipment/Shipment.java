package com.emre.kargotakip.shipment;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "shipments")
public class Shipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String trackingNumber;

    @Column(nullable = false, length = 100)
    private String senderName;

    @Column(nullable = false, length = 100)
    private String receiverName;

    @Column(nullable = false, length = 20)
    private String receiverPhone;

    @Column(length = 120)
    private String receiverEmail;

    @Column(nullable = false, length = 60)
    private String originCity;

    @Column(nullable = false, length = 60)
    private String destinationCity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ShipmentStatus status;

    @Column(nullable = false)
    private boolean delayed;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "shipment", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("occurredAt DESC")
    private List<ShipmentEvent> events = new ArrayList<>();

    protected Shipment() {
    }

    public Shipment(String trackingNumber, String senderName, String receiverName,
                    String receiverPhone, String receiverEmail,
                    String originCity, String destinationCity) {
        this.trackingNumber = trackingNumber;
        this.senderName = senderName;
        this.receiverName = receiverName;
        this.receiverPhone = receiverPhone;
        this.receiverEmail = receiverEmail;
        this.originCity = originCity;
        this.destinationCity = destinationCity;
        this.status = ShipmentStatus.ACCEPTED;
        this.createdAt = Instant.now();
        this.updatedAt = this.createdAt;
        this.events.add(new ShipmentEvent(this, ShipmentStatus.ACCEPTED, originCity, "Gönderi kabul edildi"));
    }

    public void changeStatus(ShipmentStatus newStatus, String location, String description) {
        if (!status.canTransitionTo(newStatus)) {
            throw new InvalidStatusTransitionException(status, newStatus);
        }
        this.status = newStatus;
        this.delayed = false;
        this.updatedAt = Instant.now();
        this.events.add(new ShipmentEvent(this, newStatus, location, description));
    }

    public void markDelayed() {
        this.delayed = true;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTrackingNumber() { return trackingNumber; }
    public String getSenderName() { return senderName; }
    public String getReceiverName() { return receiverName; }
    public String getReceiverPhone() { return receiverPhone; }
    public String getReceiverEmail() { return receiverEmail; }
    public String getOriginCity() { return originCity; }
    public String getDestinationCity() { return destinationCity; }
    public ShipmentStatus getStatus() { return status; }
    public boolean isDelayed() { return delayed; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public List<ShipmentEvent> getEvents() { return Collections.unmodifiableList(events); }
}