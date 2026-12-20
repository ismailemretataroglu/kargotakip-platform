package com.emre.kargotakip.shipment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import org.junit.jupiter.api.Test;

class ShipmentTest {

    private Shipment yeniGonderi() {
        return new Shipment("KT0000000001", "Emre", "Ayşe",
                "05551112233", "ayse@example.com", "İstanbul", "Konya");
    }

    @Test
    void yeniGonderiKabulEdildiDurumundaBaslar() {
        Shipment shipment = yeniGonderi();

        assertThat(shipment.getStatus()).isEqualTo(ShipmentStatus.ACCEPTED);
        assertThat(shipment.isDelayed()).isFalse();
        assertThat(shipment.getEvents()).hasSize(1);
        assertThat(shipment.getEvents().get(0).getLocation()).isEqualTo("İstanbul");
    }

    @Test
    void gecerliDurumDegisikligiGecmiseKayitEkler() {
        Shipment shipment = yeniGonderi();

        shipment.changeStatus(ShipmentStatus.IN_TRANSIT, "Gebze aktarma", "Yola çıktı");

        assertThat(shipment.getStatus()).isEqualTo(ShipmentStatus.IN_TRANSIT);
        assertThat(shipment.getEvents()).hasSize(2);
        ShipmentEvent son = shipment.getEvents().get(1);
        assertThat(son.getStatus()).isEqualTo(ShipmentStatus.IN_TRANSIT);
        assertThat(son.getLocation()).isEqualTo("Gebze aktarma");
    }

    @Test
    void gecersizDurumDegisikligiReddedilir() {
        Shipment shipment = yeniGonderi();

        assertThatThrownBy(() -> shipment.changeStatus(ShipmentStatus.DELIVERED, "Konya", "Teslim"))
                .isInstanceOf(InvalidStatusTransitionException.class);

        assertThat(shipment.getStatus()).isEqualTo(ShipmentStatus.ACCEPTED);
        assertThat(shipment.getEvents()).hasSize(1);
    }

    @Test
    void durumDegisinceGecikmeIsaretiKalkar() {
        Shipment shipment = yeniGonderi();
        shipment.markDelayed();
        assertThat(shipment.isDelayed()).isTrue();

        shipment.changeStatus(ShipmentStatus.IN_TRANSIT, "Gebze aktarma", "Yola çıktı");

        assertThat(shipment.isDelayed()).isFalse();
    }

    @Test
    void geçmisDisaridanDegistirilemez() {
        Shipment shipment = yeniGonderi();

        assertThatThrownBy(() -> shipment.getEvents().clear())
                .isInstanceOf(UnsupportedOperationException.class);
    }
}