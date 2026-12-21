package com.emre.kargotakip.shipment;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ShipmentService {

    private final ShipmentRepository repository;
    private final TrackingNumberGenerator trackingNumberGenerator;
    private final ApplicationEventPublisher events;

    public ShipmentService(ShipmentRepository repository,
                           TrackingNumberGenerator trackingNumberGenerator,
                           ApplicationEventPublisher events) {
        this.repository = repository;
        this.trackingNumberGenerator = trackingNumberGenerator;
        this.events = events;
    }

    @Transactional
    public ShipmentResponse create(CreateShipmentRequest request) {
        Shipment shipment = new Shipment(
                trackingNumberGenerator.generate(),
                request.senderName(),
                request.receiverName(),
                request.receiverPhone(),
                request.receiverEmail(),
                request.originCity(),
                request.destinationCity()
        );
        Shipment saved = repository.save(shipment);
        events.publishEvent(ShipmentStatusChangedEvent.from(saved, saved.getOriginCity()));
        return ShipmentResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getByTrackingNumber(String trackingNumber) {
        return ShipmentResponse.from(findOrThrow(trackingNumber));
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getAll(boolean onlyDelayed) {
        List<Shipment> shipments = onlyDelayed
                ? repository.findByDelayedTrueOrderByUpdatedAtAsc()
                : repository.findAllByOrderByUpdatedAtDesc();
        return shipments.stream().map(ShipmentResponse::from).toList();
    }

    @Transactional
    public ShipmentResponse updateStatus(String trackingNumber, UpdateStatusRequest request) {
        Shipment shipment = findOrThrow(trackingNumber);
        shipment.changeStatus(request.status(), request.location(), request.description());
        events.publishEvent(ShipmentStatusChangedEvent.from(shipment, request.location()));
        return ShipmentResponse.from(shipment);
    }

    private Shipment findOrThrow(String trackingNumber) {
        return repository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ShipmentNotFoundException(trackingNumber));
    }
}
