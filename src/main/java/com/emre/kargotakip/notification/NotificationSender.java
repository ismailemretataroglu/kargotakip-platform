package com.emre.kargotakip.notification;

public interface NotificationSender {

    NotificationChannel channel();

    void send(String recipient, String message);
}
