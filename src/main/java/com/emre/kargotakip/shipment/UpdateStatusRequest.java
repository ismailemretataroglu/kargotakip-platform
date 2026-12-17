package com.emre.kargotakip.shipment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(
        @NotNull(message = "Yeni durum belirtilmeli")
        ShipmentStatus status,

        @NotBlank(message = "Konum boş olamaz")
        String location,

        String description
) {
}