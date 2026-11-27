
package com.example.campusconnect.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class FileStorageConfig {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Bean("attachmentUploadPath")
    public Path attachmentUploadPath() throws IOException {

        Path path = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        // Create directory if it does not exist
        Files.createDirectories(path);

        return path;
    }
}
