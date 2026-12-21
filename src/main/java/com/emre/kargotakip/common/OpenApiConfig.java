package com.emre.kargotakip.common;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String BEARER = "bearerAuth";

    @Bean
    public OpenAPI kargotakipOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Kargo Takip API")
                        .version("1.0")
                        .description("Gönderi takibi, durum akışı, gecikme tespiti ve bildirim kuyruğu. "
                                + "Korumalı uçlar için önce /api/auth/login ile token alın, sonra Authorize düğmesine yapıştırın."))
                .components(new Components().addSecuritySchemes(BEARER,
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER));
    }
}
