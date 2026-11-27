package com.example.campusconnect.dto;

import org.springframework.core.io.Resource;

public class AttachmentDownloadResponse {

    private Resource resource;
    private String fileName;
    private String fileType;

    public AttachmentDownloadResponse(
            Resource resource,
            String fileName,
            String fileType) {
        this.resource = resource;
        this.fileName = fileName;
        this.fileType = fileType;
    }

    public Resource getResource() {
        return resource;
    }

    public String getFileName() {
        return fileName;
    }

    public String getFileType() {
        return fileType;
    }
}