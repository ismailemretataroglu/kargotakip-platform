package com.emre.kargotakip.shipment;

import java.util.Set;

public enum ShipmentStatus {

    ACCEPTED("Kabul edildi"),
    IN_TRANSIT("Yolda"),
    AT_DELIVERY_BRANCH("Teslimat şubesinde"),
    OUT_FOR_DELIVERY("Dağıtımda"),
    DELIVERED("Teslim edildi"),
    RETURNED("İade edildi");

    private final String label;

    ShipmentStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public boolean canTransitionTo(ShipmentStatus next) {
        return allowedNext().contains(next);
    }

    private Set<ShipmentStatus> allowedNext() {
        return switch (this) {
            case ACCEPTED -> Set.of(IN_TRANSIT, RETURNED);
            case IN_TRANSIT -> Set.of(IN_TRANSIT, AT_DELIVERY_BRANCH, RETURNED);
            case AT_DELIVERY_BRANCH -> Set.of(OUT_FOR_DELIVERY, RETURNED);
            case OUT_FOR_DELIVERY -> Set.of(DELIVERED, AT_DELIVERY_BRANCH, RETURNED);
            case DELIVERED, RETURNED -> Set.of();
        };
    }
}