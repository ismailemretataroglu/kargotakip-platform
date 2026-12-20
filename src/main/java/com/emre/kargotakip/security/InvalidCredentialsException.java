package com.emre.kargotakip.security;

public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Kullanıcı adı veya şifre hatalı");
    }
}