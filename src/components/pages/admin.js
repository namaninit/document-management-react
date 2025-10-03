import React, { useState } from "react";

/**
 * Static admin creation page.
 * The Postman collection didn't provide an admin create endpoint, so this page
 * demonstrates local handling. If your backend has a create user endpoint,
 * replace the submit handler to POST to that endpoint.
 */
export default function Admin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [created, setCreated] = useState(false);

  const handleCreate = (e) => {
    e.preventDefault();
    // If your backend endpoint exists, call it here.
    // For now we simulate success.
    if (!username || !password) {
      alert("Enter username and password");
      return;
    }
    // Simulate API call
    setTimeout(() => {
      setCreated(true);
    }, 500);
  };

  return (
    <div style={{ maxWidth: 640 }} className="mx-auto">
      <h3>Admin - Create User</h3>
      {created ? (
        <div className="alert alert-success">User created (simulated)</div>
      ) : (
        <form onSubmit={handleCreate}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
            />
          </div>
          <button className="btn btn-primary" type="submit">
            Create User
          </button>
        </form>
      )}
    </div>
  );
}
