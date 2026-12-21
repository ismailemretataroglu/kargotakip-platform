package com.emre.kargotakip.notification;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findTop50ByStatusOrderByCreatedAtAsc(NotificationStatus status);

    List<Notification> findByTrackingNumberOrderByCreatedAtDesc(String trackingNumber);

    List<Notification> findTop50ByOrderByCreatedAtDesc();
}
