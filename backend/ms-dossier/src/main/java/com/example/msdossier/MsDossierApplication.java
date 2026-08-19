package com.example.msdossier;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients // <-- À AJOUTER
public class MsDossierApplication {
    public static void main(String[] args) {
        SpringApplication.run(MsDossierApplication.class, args);
    }
}