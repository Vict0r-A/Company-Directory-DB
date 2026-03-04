package com.app.backend.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

@Configuration
public class S3Config {

    @Bean
    @ConditionalOnProperty(prefix = "app.aws.s3", name = "mock", havingValue = "false")
    public S3Client s3Client(@Value("${app.aws.region}") String awsRegion) {
        return S3Client.builder()
                .region(Region.of(awsRegion))
                .build();
    }
}
