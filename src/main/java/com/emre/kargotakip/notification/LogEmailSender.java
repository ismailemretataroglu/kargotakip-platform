package com.emre.kargotakip.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class LogEmailSender implements NotificationSender {

    private static final Logger log = LoggerFactory.getLogger(LogEmailSender.class);

    @Override
    public NotificationChannel channel() {
        return NotificationChannel.EMAIL;
    }

    @Override
    public void send(String recipient, String message) {
        log.info("✉️ E-posta → {}: {}", recipient, message);
    }
}
