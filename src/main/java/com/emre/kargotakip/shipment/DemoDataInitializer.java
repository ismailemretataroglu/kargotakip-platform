package com.emre.kargotakip.shipment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Veritabanı boşsa paneli dolu göstermek için örnek gönderiler ekler.
 * kargotakip.demo-data=false ile kapatılır. Bildirim üretmez.
 */
@Component
@ConditionalOnProperty(name = "kargotakip.demo-data", havingValue = "true")
public class DemoDataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataInitializer.class);

    private final ShipmentRepository repository;
    private final TrackingNumberGenerator trackingNumbers;

    public DemoDataInitializer(ShipmentRepository repository, TrackingNumberGenerator trackingNumbers) {
        this.repository = repository;
        this.trackingNumbers = trackingNumbers;
    }

    private record Step(ShipmentStatus status, String location, String description) {
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (repository.count() > 0) {
            return;
        }

        create("Lale Tekstil", "Mehmet Kaya", "İstanbul", "Konya", false,
                new Step(ShipmentStatus.IN_TRANSIT, "Gebze Aktarma Merkezi", "Aktarma merkezinden çıktı"),
                new Step(ShipmentStatus.AT_DELIVERY_BRANCH, "Konya Selçuklu Şube", "Teslimat şubesine ulaştı"),
                new Step(ShipmentStatus.OUT_FOR_DELIVERY, "Konya Selçuklu Şube", "Kurye dağıtıma çıkardı"));
        create("Ege Zeytin", "Ayşe Demir", "İzmir", "Ankara", false,
                new Step(ShipmentStatus.IN_TRANSIT, "İzmir Aktarma Merkezi", "Yola çıktı"));
        create("Kitapyurdu Depo", "Can Yıldız", "İstanbul", "Antalya", true,
                new Step(ShipmentStatus.IN_TRANSIT, "Bursa Aktarma Merkezi", "Aktarma merkezinde bekliyor"));
        create("Anadolu Elektronik", "Zeynep Arslan", "Ankara", "Trabzon", false,
                new Step(ShipmentStatus.IN_TRANSIT, "Ankara Aktarma Merkezi", "Yola çıktı"),
                new Step(ShipmentStatus.AT_DELIVERY_BRANCH, "Trabzon Ortahisar Şube", "Teslimat şubesine ulaştı"),
                new Step(ShipmentStatus.OUT_FOR_DELIVERY, "Trabzon Ortahisar Şube", "Kurye dağıtıma çıkardı"),
                new Step(ShipmentStatus.DELIVERED, "Trabzon", "Alıcıya teslim edildi"));
        create("Mavi Kozmetik", "Emre Şahin", "Bursa", "Gaziantep", false);
        create("Kuzey Spor", "Elif Aydın", "Samsun", "İstanbul", false,
                new Step(ShipmentStatus.IN_TRANSIT, "Samsun Aktarma Merkezi", "Yola çıktı"),
                new Step(ShipmentStatus.RETURNED, "Samsun Aktarma Merkezi", "Gönderici talebiyle iade edildi"));
        create("Doğa Bahçe", "Burak Çelik", "Adana", "Kayseri", true,
                new Step(ShipmentStatus.IN_TRANSIT, "Adana Aktarma Merkezi", "Yola çıktı"),
                new Step(ShipmentStatus.AT_DELIVERY_BRANCH, "Kayseri Kocasinan Şube", "Teslimat şubesine ulaştı"));

        log.info("Demo verisi eklendi: {} gönderi", repository.count());
    }

    private void create(String sender, String receiver, String origin, String destination, boolean delayed, Step... steps) {
        Shipment shipment = new Shipment(trackingNumbers.generate(), sender, receiver,
                "05551234567", null, origin, destination);
        for (Step step : List.of(steps)) {
            shipment.changeStatus(step.status(), step.location(), step.description());
        }
        if (delayed) {
            shipment.markDelayed();
        }
        repository.save(shipment);
    }
}
