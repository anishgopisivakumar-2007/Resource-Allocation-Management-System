import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../UserDashboard.css";
function UserDashboard() {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [requests, setRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [purpose, setPurpose] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const [resourceResponse, requestResponse, allocationResponse] = await Promise.all([
        api.get("/resources?availabilityStatus=AVAILABLE"),
        api.get("/allocations/my-requests"),
        api.get("/allocations/my-allocations")
      ]);
      setResources(resourceResponse.data.resources);
      setRequests(requestResponse.data.requests);
      setAllocations(allocationResponse.data.allocations);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchDashboardData();
  }, []);
  const handleRequest = async (resourceId) => {
    if (!purpose[resourceId]?.trim()) {
      setError("Please enter a purpose before submitting your request.");
      return;
    }
    setError("");
    setMessage("");
    setSubmitting(resourceId);
    try {
      await api.post("/allocations/request", {
        resourceId,
        purpose: purpose[resourceId]
      });
      setPurpose((previous) => ({ ...previous, [resourceId]: "" }));
      setMessage("Allocation request submitted successfully.");
      await fetchDashboardData();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to submit allocation request.");
    } finally {
      setSubmitting("");
    }
  };
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login", {
        replace: true,
        state: { message: "You have been logged out successfully." }
      });
    } catch (error) {
      setError(error.response?.data?.message || "Logout failed. Please try again.");
    }
  };
  if (loading) {
    return <div className="dashboard-container"><p>Loading dashboard...</p></div>;
  }
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>Resource Allocation</h1>
          <p>Management System</p>
        </div>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-welcome">
          <h2>Welcome!</h2>
          <p>View resources and manage your allocation requests.</p>
        </section>
        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}
        <section className="dashboard-section">
          <h2>Available Resources</h2>
          {resources.length === 0 ? (
            <p>No resources are currently available.</p>
          ) : (
            <div className="resource-grid">
              {resources.map((resource) => (
                <div className="resource-card" key={resource._id}>
                  <h3>{resource.resourceName}</h3>
                  <p>{resource.description || "No description available."}</p>
                  <p><strong>Category:</strong> {resource.category}</p>
                  <p className="available-status">Available</p>
                  <textarea
                    placeholder="Enter the purpose for requesting this resource"
                    value={purpose[resource._id] || ""}
                    onChange={(e) => setPurpose((previous) => ({
                      ...previous,
                      [resource._id]: e.target.value
                    }))}
                  />
                  <button
                    onClick={() => handleRequest(resource._id)}
                    disabled={submitting === resource._id}
                  >
                    {submitting === resource._id ? "Submitting..." : "Request Resource"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="dashboard-section">
          <h2>My Allocation Requests</h2>
          {requests.length === 0 ? (
            <p>You haven't submitted any requests yet.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Resource</th>
                    <th>Purpose</th>
                    <th>Status</th>
                    <th>Rejection Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request._id}>
                      <td>{request.resourceId?.resourceName || "Resource unavailable"}</td>
                      <td>{request.purpose}</td>
                      <td>{request.requestStatus}</td>
                      <td>{request.rejectionReason || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="dashboard-section">
          <h2>My Active Allocations</h2>
          {allocations.length === 0 ? (
            <p>You don't have any active allocations.</p>
          ) : (
            <div className="resource-grid">
              {allocations.map((allocation) => (
                <div className="resource-card" key={allocation._id}>
                  <h3>{allocation.resourceId?.resourceName || "Resource unavailable"}</h3>
                  <p>{allocation.resourceId?.description || "No description available."}</p>
                  <p><strong>Category:</strong> {allocation.resourceId?.category}</p>
                  <p><strong>Purpose:</strong> {allocation.requestId?.purpose}</p>
                  <p className="available-status">Active Allocation</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
export default UserDashboard;