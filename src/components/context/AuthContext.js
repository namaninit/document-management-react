import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("dms_token") || null);
  const [mobile, setMobile] = useState(localStorage.getItem("dms_mobile") || "");

  useEffect(() => {
    if (token) localStorage.setItem("dms_token", token);
    else localStorage.removeItem("dms_token");
  }, [token]);

  useEffect(() => {
    if (mobile) localStorage.setItem("dms_mobile", mobile);
    else localStorage.removeItem("dms_mobile");
  }, [mobile]);

  const login = (newToken, mobileNumber) => {
    setToken(newToken);
    setMobile(mobileNumber);
  };

  const logout = () => {
    setToken(null);
    setMobile("");
    localStorage.removeItem("dms_token");
    localStorage.removeItem("dms_mobile");
  };

  return (
    <AuthContext.Provider value={{ token, mobile, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
