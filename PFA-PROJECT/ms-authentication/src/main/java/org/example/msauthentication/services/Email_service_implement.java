package org.example.msauthentication.services;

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
    public void sendOtpEmail(String to, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(to);
        message.setSubject("Code de vérification");
        message.setText("Votre code de vérification est : " + otp +
                "\n\nCe code est valide pendant 5 minutes.");

        mailSender.send(message);
    }
}
