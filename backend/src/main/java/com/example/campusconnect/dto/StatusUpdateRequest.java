package com.example.campusconnect.dto;

import com.example.campusconnect.enums.ComplaintStatus;

public class StatusUpdateRequest {

    private ComplaintStatus status;

    public StatusUpdateRequest() {
    }

    public ComplaintStatus getStatus() {
        return status;
    }

    public void setStatus(ComplaintStatus status) {
        this.status = status;
    }

}