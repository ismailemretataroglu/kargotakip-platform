package com.emre.kargotakip.shipment;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "shipment_events")
public class ShipmentEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shipment_id")
    private Shipment shipment;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ShipmentStatus status;

    @Column(nullable = false, length = 120)
    private String location;

    @Column(length = 255)
    private String description;

    @Column(nullable = false)
    private Instant occurredAt;

    protected ShipmentEvent() {
    }

    ShipmentEvent(Shipment shipment, ShipmentStatus status, String location, String description) {
        this.shipment = shipment;
        this.status = status;
        this.location = location;
        this.description = description;
        this.occurredAt = Instant.now();
    }

    public Long getId() { return id; }
    public ShipmentStatus getStatus() { return status; }
    public String getLocation() { return location; }
    public String getDescription() { return description; }
    public Instant getOccurredAt() { return occurredAt; }
}