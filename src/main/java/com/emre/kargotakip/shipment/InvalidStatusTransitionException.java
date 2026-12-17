package com.emre.kargotakip.shipment;

public class InvalidStatusTransitionException extends RuntimeException {

    public InvalidStatusTransitionException(ShipmentStatus from, ShipmentStatus to) {
        super("Gönderi '" + from.getLabel() + "' durumundan '" + to.getLabel() + "' durumuna geçemez");
    }
}