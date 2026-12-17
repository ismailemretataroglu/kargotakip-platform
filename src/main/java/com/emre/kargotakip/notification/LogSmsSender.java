package com.emre.kargotakip.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class LogSmsSender implements NotificationSender {

    private static final Logger log = LoggerFactory.getLogger(LogSmsSender.class);

    @Override
    public NotificationChannel channel() {
        return NotificationChannel.SMS;
    }

    @Override
    public void send(String recipient, String message) {
        log.info("📱 SMS → {}: {}", recipient, message);
    }
}
