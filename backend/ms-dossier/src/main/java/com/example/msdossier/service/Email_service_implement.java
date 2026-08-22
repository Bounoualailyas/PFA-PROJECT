package com.example.msdossier.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class Email_service_implement implements Email_service{
    private final JavaMailSender mailSender;
    public Email_service_implement(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendOtpEmail(String email, String objet, String contenue) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(email);
        message.setSubject(objet);
        message.setText(contenue);

        mailSender.send(message);
    }
}
