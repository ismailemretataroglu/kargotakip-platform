package com.emre.kargotakip.shipment;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

class ShipmentStatusTest {

    @Test
    void kabulEdilenGonderiYolaCikabilir() {
        assertThat(ShipmentStatus.ACCEPTED.canTransitionTo(ShipmentStatus.IN_TRANSIT)).isTrue();
    }

    @Test
    void kabulEdilenGonderiDogrudanTeslimEdilemez() {
        assertThat(ShipmentStatus.ACCEPTED.canTransitionTo(ShipmentStatus.DELIVERED)).isFalse();
    }

    @Test
    void dagitimdakiGonderiSubeyeGeriDonebilir() {
        assertThat(ShipmentStatus.OUT_FOR_DELIVERY.canTransitionTo(ShipmentStatus.AT_DELIVERY_BRANCH)).isTrue();
    }

    @ParameterizedTest
    @EnumSource(ShipmentStatus.class)
    void teslimEdilenGonderininDurumuDegismez(ShipmentStatus next) {
        assertThat(ShipmentStatus.DELIVERED.canTransitionTo(next)).isFalse();
    }

    @ParameterizedTest
    @EnumSource(ShipmentStatus.class)
    void iadeEdilenGonderininDurumuDegismez(ShipmentStatus next) {
        assertThat(ShipmentStatus.RETURNED.canTransitionTo(next)).isFalse();
    }
}