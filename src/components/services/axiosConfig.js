import axios from "axios";

const API_BASE = "https://apis.allsoft.co/api/documentManagement";

const instance = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

// Attach token header named 'token' as required by Postman
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("dms_token");
  if (token) {
    config.headers = config.headers || {};
    config.headers["token"] = token;
  }
  return config;
});

export default instance;
