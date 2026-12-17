package com.emre.kargotakip.shipment;

import java.time.Instant;
import java.util.List;

public record ShipmentResponse(
        String trackingNumber,
        String senderName,
        String receiverName,
        String originCity,
        String destinationCity,
        ShipmentStatus status,
        String statusLabel,
        boolean delayed,
        Instant createdAt,
        Instant updatedAt,
        List<ShipmentEventResponse> events
) {
    static ShipmentResponse from(Shipment s) {
        return new ShipmentResponse(
                s.getTrackingNumber(),
                s.getSenderName(),
                s.getReceiverName(),
                s.getOriginCity(),
                s.getDestinationCity(),
                s.getStatus(),
                s.getStatus().getLabel(),
                s.isDelayed(),
                s.getCreatedAt(),
                s.getUpdatedAt(),
                s.getEvents().stream().map(ShipmentEventResponse::from).toList()
        );
    }
}