
import api from "../api/axiosInstance";

// Get all attachments for a complaint
export const getAttachments = async (complaintId) => {
    const response = await api.get(
        `/api/complaints/${complaintId}/attachments`
    );
    return response.data;
};

// Upload an attachment
export const uploadAttachment = async (complaintId, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
        `/api/complaints/${complaintId}/attachments`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return response.data;
};

// Download an attachment
export const downloadAttachment = async (complaintId, attachmentId) => {
    const response = await api.get(
        `/api/complaints/${complaintId}/attachments/${attachmentId}/download`,
        {
            responseType: "blob"
        }
    );

    return response;
};

// Delete an attachment
export const deleteAttachment = async (complaintId, attachmentId) => {
    const response = await api.delete(
        `/api/complaints/${complaintId}/attachments/${attachmentId}`
    );

    return response.data;
};
