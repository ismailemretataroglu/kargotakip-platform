package com.emre.kargotakip.notification;

import com.emre.kargotakip.shipment.ShipmentDelayedEvent;
import com.emre.kargotakip.shipment.ShipmentStatusChangedEvent;
import org.springframework.stereotype.Component;

@Component
public class NotificationMessageBuilder {

    public String build(ShipmentStatusChangedEvent e) {
        String name = e.receiverName().split(" ")[0];
        return switch (e.newStatus()) {
            case ACCEPTED -> "Merhaba %s, %s numaralı gönderiniz %s şubemizde kabul edildi."
                    .formatted(name, e.trackingNumber(), e.location());
            case IN_TRANSIT -> "%s numaralı gönderiniz yolda: %s."
                    .formatted(e.trackingNumber(), e.location());
            case AT_DELIVERY_BRANCH -> "%s numaralı gönderiniz teslimat şubenize ulaştı: %s."
                    .formatted(e.trackingNumber(), e.location());
            case OUT_FOR_DELIVERY -> "Merhaba %s, %s numaralı gönderiniz bugün dağıtımda. Kuryemiz yola çıktı."
                    .formatted(name, e.trackingNumber());
            case DELIVERED -> "%s numaralı gönderiniz teslim edildi. İyi günlerde kullanın!"
                    .formatted(e.trackingNumber());
            case RETURNED -> "%s numaralı gönderiniz göndericiye iade edildi."
                    .formatted(e.trackingNumber());
        };
    }

    public String buildDelay(ShipmentDelayedEvent e) {
        String name = e.receiverName().split(" ")[0];
        return ("Merhaba %s, %s numaralı gönderiniz planlanandan geç ilerliyor. "
                + "Gecikme için özür dileriz, gönderiniz hareket ettiğinde sizi bilgilendireceğiz.")
                .formatted(name, e.trackingNumber());
    }
}
