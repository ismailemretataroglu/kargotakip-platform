package com.emre.kargotakip.shipment;

public class ShipmentNotFoundException extends RuntimeException {

    public ShipmentNotFoundException(String trackingNumber) {
        super("'" + trackingNumber + "' takip numaralı gönderi bulunamadı");
    }
}
