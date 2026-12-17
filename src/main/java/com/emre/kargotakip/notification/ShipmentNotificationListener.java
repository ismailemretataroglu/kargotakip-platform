package com.emre.kargotakip.notification;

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
        String message = messageBuilder.build(event);
        repository.save(new Notification(event.trackingNumber(), NotificationChannel.SMS, event.receiverPhone(), message));
        if (event.receiverEmail() != null && !event.receiverEmail().isBlank()) {
            repository.save(new Notification(event.trackingNumber(), NotificationChannel.EMAIL, event.receiverEmail(), message));
        }
    }
}
