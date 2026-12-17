package com.emre.kargotakip.shipment;

public record ShipmentStatusChangedEvent(
        String trackingNumber,
        String receiverName,
        String receiverPhone,
        String receiverEmail,
        ShipmentStatus newStatus,
        String location
) {
    static ShipmentStatusChangedEvent from(Shipment s, String location) {
        return new ShipmentStatusChangedEvent(
                s.getTrackingNumber(), s.getReceiverName(), s.getReceiverPhone(),
                s.getReceiverEmail(), s.getStatus(), location
        );
    }
}