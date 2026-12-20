package com.emre.kargotakip.shipment;

import java.time.Duration;
import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DelayDetectionJob {

    private static final Logger log = LoggerFactory.getLogger(DelayDetectionJob.class);

    private static final Set<ShipmentStatus> ACTIVE_STATUSES = EnumSet.of(
            ShipmentStatus.ACCEPTED,
            ShipmentStatus.IN_TRANSIT,
            ShipmentStatus.AT_DELIVERY_BRANCH,
            ShipmentStatus.OUT_FOR_DELIVERY
    );

    private final ShipmentRepository repository;
    private final ApplicationEventPublisher events;
    private final Duration threshold;

    public DelayDetectionJob(ShipmentRepository repository,
                             ApplicationEventPublisher events,
                             @Value("${kargotakip.delay.threshold:24h}") Duration threshold) {
        this.repository = repository;
        this.events = events;
        this.threshold = threshold;
    }

    @Scheduled(fixedDelayString = "${kargotakip.delay.check-interval:900000}", initialDelay = 15000)
    @Transactional
    public void markStaleShipmentsAsDelayed() {
        Instant cutoff = Instant.now().minus(threshold);
        List<Shipment> stale = repository.findByStatusInAndDelayedFalseAndUpdatedAtBefore(ACTIVE_STATUSES, cutoff);

        for (Shipment shipment : stale) {
            shipment.markDelayed();
            events.publishEvent(ShipmentDelayedEvent.from(shipment));
        }

        if (!stale.isEmpty()) {
            log.info("Gecikme kontrolü: {} gönderi gecikmede olarak işaretlendi", stale.size());
        }
    }
}
