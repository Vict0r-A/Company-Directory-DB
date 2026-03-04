package com.app.backend.password;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PasswordEmailService {

    private static final Logger LOGGER = LoggerFactory.getLogger(PasswordEmailService.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;
    private final String resetUrlBase;
    private final boolean mockDelivery;

    public PasswordEmailService(JavaMailSender mailSender,
                                @Value("${app.mail.from:no-reply@companydirectory.local}") String fromAddress,
                                @Value("${app.frontend.reset-password-url:http://localhost:5173/reset-password}") String resetUrlBase,
                                @Value("${app.mail.mock:true}") boolean mockDelivery) {
        this.mailSender = mailSender;
        this.fromAddress = fromAddress;
        this.resetUrlBase = resetUrlBase;
        this.mockDelivery = mockDelivery;
    }

    public void sendPasswordReset(String destinationEmail, String token) {
        String resetLink = resetUrlBase + "?token=" + token;
        if (mockDelivery) {
            LOGGER.info("Mock password reset email to {} -> {}", destinationEmail, resetLink);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(destinationEmail);
        message.setSubject("Reset your Company Directory password");
        message.setText("Use this link to reset your password: " + resetLink + "\n\n"
                + "This link expires in 30 minutes.");
        mailSender.send(message);
    }
}
