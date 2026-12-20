package com.emre.kargotakip.user;

public class UsernameTakenException extends RuntimeException {

    public UsernameTakenException(String username) {
        super("Bu kullanıcı adı zaten kullanılıyor: " + username);
    }
}
