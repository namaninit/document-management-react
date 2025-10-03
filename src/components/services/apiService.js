import api from "../services/axiosConfig";

// Endpoints per Postman
export const generateOTP = (mobile_number) =>
  api.post("/generateOTP", { mobile_number });

export const validateOTP = (mobile_number, otp) =>
  api.post("/validateOTP", { mobile_number, otp });

export const saveDocumentEntry = (formData) =>
  api.post("/saveDocumentEntry", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const searchDocumentEntry = (payload) =>
  api.post("/searchDocumentEntry", payload);

export const documentTags = (term = "") => api.post("/documentTags", { term });

// Download file (returns blob)
export const downloadFileByUrl = async (downloadUrl) => {
  // If backend returns file URL, use axios to fetch blob with token header attached by interceptor
  const response = await api.get(downloadUrl, { responseType: "blob" });
  return response.data;
};
