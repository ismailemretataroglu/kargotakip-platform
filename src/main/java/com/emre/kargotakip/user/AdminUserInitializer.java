package com.emre.kargotakip.user;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminUserInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminUserInitializer.class);

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String adminUsername;
    private final String adminPassword;

    public AdminUserInitializer(AppUserRepository users,
                                PasswordEncoder passwordEncoder,
                                @Value("${kargotakip.admin.username}") String adminUsername,
                                @Value("${kargotakip.admin.password}") String adminPassword) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.existsByUsername(adminUsername)) {
            return;
        }
        users.save(new AppUser(adminUsername, passwordEncoder.encode(adminPassword), "Sistem Yöneticisi", Role.ADMIN));
        log.info("İlk admin hesabı oluşturuldu: {}", adminUsername);
    }
}