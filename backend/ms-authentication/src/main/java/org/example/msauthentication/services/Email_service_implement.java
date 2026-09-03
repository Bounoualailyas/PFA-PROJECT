package org.example.msauthentication.services;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class Email_service_implement implements Email_service{

    private final JavaMailSender mailSender;
    public Email_service_implement(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendOtpEmail(String to, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject("🔐 Votre code de vérification");

            String htmlContent = """
                <!DOCTYPE html>
                <html lang="fr">
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; }
                        .container { max-width: 500px; background-color: #ffffff; margin: 0 auto; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
                        .header { background-color: #1b365d; color: #ffffff; padding: 20px; text-align: center; }
                        .header h1 { margin: 0; font-size: 18px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
                        .content { padding: 30px; color: #333333; line-height: 1.6; text-align: center; }
                        .otp-box { background-color: #f0f4f8; border: 2px dashed #1b365d; padding: 15px; margin: 25px 0; border-radius: 6px; font-size: 32px; font-weight: bold; color: #1b365d; letter-spacing: 6px; }
                        .warning { font-size: 13px; color: #d9534f; margin-top: 15px; }
                        .footer { background-color: #f8f9fa; border-top: 1px solid #eeeeee; padding: 15px; text-align: center; font-size: 12px; color: #777777; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Authentification Sécurisée</h1>
                        </div>
                        <div class="content">
                            <p>Bonjour,</p>
                            <p>Pour finaliser votre connexion, veuillez utiliser le code de vérification temporaire ci-dessous :</p>
                            
                            <div class="otp-box">%s</div>
                            
                            <p class="warning">⚠️ Ce code est strictement confidentiel et reste valide pendant <strong>5 minutes</strong>.</p>
                            <p style="font-size: 13px; color: #666666;">Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet e-mail.</p>
                        </div>
                        <div class="footer">
                            <p>© 2026 Système de Gestion des Franchsies Douanière - Sécurité des Accès</p>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(otp);

            helper.setText(htmlContent, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            System.err.println("⚠️ Erreur lors de l'envoi de l'OTP à " + to + " : " + e.getMessage());
            throw new RuntimeException("Impossible d'envoyer l'email de vérification", e);
        }
    }
}
