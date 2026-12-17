package com.emre.kargotakip;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class KargotakipApplication {

	public static void main(String[] args) {
		SpringApplication.run(KargotakipApplication.class, args);
	}

}
