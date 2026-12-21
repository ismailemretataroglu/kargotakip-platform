package com.emre.kargotakip.shipment;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    Optional<Shipment> findByTrackingNumber(String trackingNumber);

    boolean existsByTrackingNumber(String trackingNumber);

    List<Shipment> findByStatusInAndDelayedFalseAndUpdatedAtBefore(Collection<ShipmentStatus> statuses, Instant before);

    List<Shipment> findByDelayedTrueOrderByUpdatedAtAsc();

    List<Shipment> findAllByOrderByUpdatedAtDesc();
}
