package com.emre.kargotakip.shipment;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ShipmentService {

    private final ShipmentRepository repository;
    private final TrackingNumberGenerator trackingNumberGenerator;

    public ShipmentService(ShipmentRepository repository, TrackingNumberGenerator trackingNumberGenerator) {
        this.repository = repository;
        this.trackingNumberGenerator = trackingNumberGenerator;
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
        return ShipmentResponse.from(repository.save(shipment));
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getByTrackingNumber(String trackingNumber) {
        return ShipmentResponse.from(findOrThrow(trackingNumber));
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getAll() {
        return repository.findAll().stream().map(ShipmentResponse::from).toList();
    }

    @Transactional
    public ShipmentResponse updateStatus(String trackingNumber, UpdateStatusRequest request) {
        Shipment shipment = findOrThrow(trackingNumber);
        shipment.changeStatus(request.status(), request.location(), request.description());
        return ShipmentResponse.from(shipment);
    }

    private Shipment findOrThrow(String trackingNumber) {
        return repository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ShipmentNotFoundException(trackingNumber));
    }
}
