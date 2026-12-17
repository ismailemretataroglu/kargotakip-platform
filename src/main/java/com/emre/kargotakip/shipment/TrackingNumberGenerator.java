package com.emre.kargotakip.shipment;

import org.springframework.stereotype.Component;

import java.util.concurrent.ThreadLocalRandom;

@Component
public class TrackingNumberGenerator {

    private final ShipmentRepository repository;

    public TrackingNumberGenerator(ShipmentRepository repository) {
        this.repository = repository;
    }

    public String generate() {
        String number;
        do {
            long digits = ThreadLocalRandom.current().nextLong(1_000_000_000L, 10_000_000_000L);
            number = "KT" + digits;
        } while (repository.existsByTrackingNumber(number));
        return number;
    }
}
