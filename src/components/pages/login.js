import React, { useState } from "react";
import { generateOTP, validateOTP } from "../services/apiService";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [mobile, setMobile] = useState(localStorage.getItem("dms_mobile") || "");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const requestOtp = async () => {
    if (!mobile || mobile.length < 6) {
      alert("Enter a valid mobile number");
      return;
    }
    setLoading(true);
    try {
      const res = await generateOTP(mobile);
      // API likely returns success message. We only mark OTP requested.
      setOtpSent(true);
      alert("OTP requested. Check your phone (or use Postman mock).");
    } catch (err) {
      console.error(err);
      alert("Failed to request OTP");
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async () => {
    if (!otp) {
      alert("Enter OTP");
      return;
    }
    setLoading(true);
    try {
      const res = await validateOTP(mobile, otp);
      // Expect token in response. Adapting to typical response: res.data.token
      const token = res?.data?.token || res?.data?.data?.token || res?.data;
      if (!token) {
        alert("No token returned. Check response (see console).");
        console.log("validateOTP response:", res.data);
        setLoading(false);
        return;
      }
      login(token, mobile);
      alert("Logged in successfully");
      navigate("/upload");
    } catch (err) {
      console.error(err);
      alert("OTP validation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto" style={{ maxWidth: 480 }}>
      <h3>Login with OTP</h3>
      <div className="mb-3">
        <label className="form-label">Mobile Number</label>
        <input
          type="text"
          className="form-control"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="Enter mobile number (use your number)"
        />
      </div>

      {!otpSent && (
        <button className="btn btn-primary" onClick={requestOtp} disabled={loading}>
          {loading ? "Requesting..." : "Request OTP"}
        </button>
      )}

      {otpSent && (
        <>
          <div className="mb-3 mt-3">
            <label className="form-label">Enter OTP</label>
            <input
              type="text"
              className="form-control"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
          </div>
          <button className="btn btn-success me-2" onClick={submitOtp} disabled={loading}>
            {loading ? "Validating..." : "Validate OTP"}
          </button>
          <button
            className="btn btn-link"
            onClick={() => {
              setOtpSent(false);
              setOtp("");
            }}
          >
            Change number
          </button>
        </>
      )}
    </div>
  );
}
