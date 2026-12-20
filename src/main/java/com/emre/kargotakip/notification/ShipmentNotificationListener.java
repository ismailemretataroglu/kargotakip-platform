package com.emre.kargotakip.notification;

import com.emre.kargotakip.shipment.ShipmentDelayedEvent;
import com.emre.kargotakip.shipment.ShipmentStatusChangedEvent;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ShipmentNotificationListener {

    private final NotificationRepository repository;
    private final NotificationMessageBuilder messageBuilder;

    public ShipmentNotificationListener(NotificationRepository repository, NotificationMessageBuilder messageBuilder) {
        this.repository = repository;
        this.messageBuilder = messageBuilder;
    }

    @TransactionalEventListener
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void on(ShipmentStatusChangedEvent event) {
        enqueue(event.trackingNumber(), event.receiverPhone(), event.receiverEmail(), messageBuilder.build(event));
    }

    @TransactionalEventListener
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void on(ShipmentDelayedEvent event) {
        enqueue(event.trackingNumber(), event.receiverPhone(), event.receiverEmail(), messageBuilder.buildDelay(event));
    }

    private void enqueue(String trackingNumber, String phone, String email, String message) {
        repository.save(new Notification(trackingNumber, NotificationChannel.SMS, phone, message));
        if (email != null && !email.isBlank()) {
            repository.save(new Notification(trackingNumber, NotificationChannel.EMAIL, email, message));
        }
    }
}
