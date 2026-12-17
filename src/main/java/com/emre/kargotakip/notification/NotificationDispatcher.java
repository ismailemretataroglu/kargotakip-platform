package com.emre.kargotakip.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
public class NotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatcher.class);

    private final NotificationRepository repository;
    private final Map<NotificationChannel, NotificationSender> senders;

    public NotificationDispatcher(NotificationRepository repository, List<NotificationSender> senders) {
        this.repository = repository;
        this.senders = senders.stream().collect(Collectors.toMap(NotificationSender::channel, Function.identity()));
    }

    @Scheduled(fixedDelayString = "${kargotakip.notifications.dispatch-interval:10000}")
    @Transactional
    public void dispatchPending() {
        List<Notification> pending = repository.findTop50ByStatusOrderByCreatedAtAsc(NotificationStatus.PENDING);
        for (Notification n : pending) {
            try {
                senders.get(n.getChannel()).send(n.getRecipient(), n.getMessage());
                n.markSent();
            } catch (Exception ex) {
                log.warn("Bildirim gönderilemedi (id={}): {}", n.getId(), ex.getMessage());
                n.markAttemptFailed(ex.getMessage());
            }
        }
    }
}
