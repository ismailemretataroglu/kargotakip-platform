package com.emre.kargotakip.shipment;

public record ShipmentDelayedEvent(
        String trackingNumber,
        String receiverName,
        String receiverPhone,
        String receiverEmail,
        ShipmentStatus status
) {
    static ShipmentDelayedEvent from(Shipment s) {
        return new ShipmentDelayedEvent(
                s.getTrackingNumber(), s.getReceiverName(), s.getReceiverPhone(),
                s.getReceiverEmail(), s.getStatus()
        );
    }
}
