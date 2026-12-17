package com.emre.kargotakip.shipment;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateShipmentRequest(
        @NotBlank(message = "Gönderici adı boş olamaz")
        @Size(max = 100)
        String senderName,

        @NotBlank(message = "Alıcı adı boş olamaz")
        @Size(max = 100)
        String receiverName,

        @NotBlank(message = "Alıcı telefonu boş olamaz")
        @Pattern(regexp = "^05\\d{9}$", message = "Telefon 05XXXXXXXXX biçiminde olmalı")
        String receiverPhone,

        @Email(message = "Geçerli bir e-posta adresi girin")
        String receiverEmail,

        @NotBlank(message = "Çıkış şehri boş olamaz")
        String originCity,

        @NotBlank(message = "Varış şehri boş olamaz")
        String destinationCity
) {
}