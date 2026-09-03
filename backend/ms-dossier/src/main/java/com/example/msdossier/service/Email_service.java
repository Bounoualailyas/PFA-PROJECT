package com.example.msdossier.service;

import jakarta.mail.MessagingException;

public interface Email_service {
        void sendOtpEmail(String to, String objet, String contenue);
        void sendHtmlEmail(String to, String subject, String htmlBody) throws MessagingException;
}
