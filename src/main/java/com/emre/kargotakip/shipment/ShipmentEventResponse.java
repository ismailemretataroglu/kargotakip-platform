package com.emre.kargotakip.shipment;

import java.time.Instant;

public record ShipmentEventResponse(
        ShipmentStatus status,
        String statusLabel,
        String location,
        String description,
        Instant occurredAt
) {
    static ShipmentEventResponse from(ShipmentEvent event) {
        return new ShipmentEventResponse(
                event.getStatus(),
                event.getStatus().getLabel(),
                event.getLocation(),
                event.getDescription(),
                event.getOccurredAt()
        );
    }
}