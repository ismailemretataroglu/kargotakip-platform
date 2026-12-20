package com.emre.kargotakip.shipment;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService service;

    public ShipmentController(ShipmentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ShipmentResponse create(@Valid @RequestBody CreateShipmentRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<ShipmentResponse> getAll(@RequestParam(defaultValue = "false") boolean delayed) {
        return service.getAll(delayed);
    }

    @GetMapping("/{trackingNumber}")
    public ShipmentResponse getByTrackingNumber(@PathVariable String trackingNumber) {
        return service.getByTrackingNumber(trackingNumber);
    }

    @PatchMapping("/{trackingNumber}/status")
    public ShipmentResponse updateStatus(@PathVariable String trackingNumber,
                                         @Valid @RequestBody UpdateStatusRequest request) {
        return service.updateStatus(trackingNumber, request);
    }
}
