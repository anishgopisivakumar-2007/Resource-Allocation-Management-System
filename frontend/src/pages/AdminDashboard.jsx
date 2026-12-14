import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../AdminDashboard.css";
function AdminDashboard() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [resources, setResources] = useState([]);
  const [reasons, setReasons] = useState({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resourceForm, setResourceForm] = useState({
    resourceName: "",
    description: "",
    category: ""
  });
  const [editingResourceId, setEditingResourceId] = useState(null);
  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const [
        requestResponse,
        allocationResponse,
        resourceResponse
      ] = await Promise.all([
        api.get("/allocations/requests"),
        api.get("/allocations/current"),
        api.get("/resources")
      ]);
      setRequests(requestResponse.data.requests);
      setAllocations(allocationResponse.data.allocations);
      setResources(resourceResponse.data.resources);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchDashboardData();
  }, []);
  const handleDecision = async (requestId, decision) => {
    const reason = reasons[requestId]?.trim() || "";
    if (decision === "reject" && !reason) {
      setError("Please enter a reason before rejecting the request.");
      return;
    }
    setError("");
    setMessage("");
    setProcessing(requestId);
    try {
      if (decision === "approve") {
        await api.patch(`/allocations/requests/${requestId}/approve`);
        setMessage("Allocation request approved successfully.");
      } else {
        await api.patch(`/allocations/requests/${requestId}/reject`, {
          rejectionReason: reason
        });
        setMessage("Allocation request rejected successfully.");
      }
      await fetchDashboardData();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to process the request."
      );
    } finally {
      setProcessing("");
    }
  };
  const handleResourceChange = (e) => {
    const { name, value } = e.target;
    setResourceForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };
  const handleResourceSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (editingResourceId) {
        await api.put(`/resources/${editingResourceId}`, resourceForm);
        setMessage("Resource updated successfully.");
      } else {
        await api.post("/resources", resourceForm);
        setMessage("Resource created successfully.");
      }
      setResourceForm({
        resourceName: "",
        description: "",
        category: ""
      });
      setEditingResourceId(null);
      await fetchDashboardData();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to save resource."
      );
    }
  };
  const handleEditResource = (resource) => {
    setEditingResourceId(resource._id);
    setResourceForm({
      resourceName: resource.resourceName,
      description: resource.description || "",
      category: resource.category
    });
    setError("");
    setMessage("");
  };
  const handleCancelEdit = () => {
    setEditingResourceId(null);
    setResourceForm({
      resourceName: "",
      description: "",
      category: ""
    });
  };
  const handleDeleteResource = async (resourceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resource?"
    );
    if (!confirmed) {
      return;
    }
    setError("");
    setMessage("");
    try {
      await api.delete(`/resources/${resourceId}`);
      setMessage("Resource deleted successfully.");
      if (editingResourceId === resourceId) {
        handleCancelEdit();
      }
      await fetchDashboardData();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to delete resource."
      );
    }
  };
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login", {
        replace: true,
        state: {
          message: "You have been logged out successfully."
        }
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Logout failed. Please try again."
      );
    }
  };
  if (loading) {
    return (
      <div className="admin-container">
        <p>Loading dashboard...</p>
      </div>
    );
  }
  return (
    <div className="admin-container">
      <header className="admin-header">
        <div>
          <h1>Resource Allocation</h1>
          <p>Management System | Admin Panel</p>
        </div>
        <button onClick={handleLogout}>Logout</button>
      </header>
      <main className="admin-content">
        <section className="admin-welcome">
          <h2>Welcome, Administrator!</h2>
          <p>Manage allocation requests and monitor resource usage.</p>
        </section>
        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}
        <section className="admin-section">
          <h2>Resource Management</h2>
          <h3>
            {editingResourceId ? "Edit Resource" : "Create New Resource"}
          </h3>
          <form
            className="admin-resource-form"
            onSubmit={handleResourceSubmit}
          >
            <input
              type="text"
              name="resourceName"
              placeholder="Resource Name"
              value={resourceForm.resourceName}
              onChange={handleResourceChange}
              required
            />
            <textarea
              name="description"
              placeholder="Resource Description"
              value={resourceForm.description}
              onChange={handleResourceChange}
            />
            <input
              type="text"
              name="category"
              placeholder="Category (e.g. LAB, HALL)"
              value={resourceForm.category}
              onChange={handleResourceChange}
              required
            />
            <button type="submit">
              {editingResourceId ? "Update Resource" : "Create Resource"}
            </button>
            {editingResourceId && (
              <button type="button" onClick={handleCancelEdit}>
                Cancel Edit
              </button>
            )}
          </form>
          <h3>All Resources</h3>
          {resources.length === 0 ? (
            <p className="admin-empty">No resources found.</p>
          ) : (
            <div className="admin-table-container">
              <table>
                <thead>
                  <tr>
                    <th>Resource Name</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Availability</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resources.map((resource) => (
                    <tr key={resource._id}>
                      <td>{resource.resourceName}</td>
                      <td>{resource.description || "-"}</td>
                      <td>{resource.category}</td>
                      <td>{resource.availabilityStatus}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            onClick={() => handleEditResource(resource)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="reject-button"
                            onClick={() => handleDeleteResource(resource._id)}
                            disabled={resource.availabilityStatus === "ALLOCATED"}
                            title={
                              resource.availabilityStatus === "ALLOCATED"
                                ? "Cannot delete an allocated resource"
                                : "Delete resource"
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="admin-section">
          <h2>Allocation Requests</h2>
          {requests.length === 0 ? (
            <p className="admin-empty">No allocation requests found.</p>
          ) : (
            <div className="admin-table-container">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Resource</th>
                    <th>Purpose</th>
                    <th>Status</th>
                    <th>Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request._id}>
                      <td>
                        {request.userId?.name || "Unknown user"}
                        <br />
                        {request.userId?.email || ""}
                      </td>
                      <td>
                        {request.resourceId?.resourceName || "Unavailable"}
                      </td>
                      <td>{request.purpose}</td>
                      <td>{request.requestStatus}</td>
                      <td>
                        {request.requestStatus === "PENDING" ? (
                          <div className="admin-actions">
                            <textarea
                              placeholder="Rejection reason (required to reject)"
                              value={reasons[request._id] || ""}
                              onChange={(e) =>
                                setReasons((previous) => ({
                                  ...previous,
                                  [request._id]: e.target.value
                                }))
                              }
                            />
                            <button
                              className="approve-button"
                              onClick={() =>
                                handleDecision(request._id, "approve")
                              }
                              disabled={processing === request._id}
                            >
                              Approve
                            </button>
                            <button
                              className="reject-button"
                              onClick={() =>
                                handleDecision(request._id, "reject")
                              }
                              disabled={processing === request._id}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span>
                            {request.requestStatus === "APPROVED"
                              ? "Approved"
                              : "Rejected"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="admin-section">
          <h2>Current Allocations</h2>
          {allocations.length === 0 ? (
            <p className="admin-empty">
              No resources are currently allocated.
            </p>
          ) : (
            <div className="admin-table-container">
              <table>
                <thead>
                  <tr>
                    <th>Resource</th>
                    <th>Allocated To</th>
                    <th>Purpose</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((allocation) => (
                    <tr key={allocation._id}>
                      <td>
                        {allocation.resourceId?.resourceName || "Unavailable"}
                      </td>
                      <td>
                        {allocation.userId?.name || "Unknown user"}
                        <br />
                        {allocation.userId?.email || ""}
                      </td>
                      <td>{allocation.requestId?.purpose || "-"}</td>
                      <td>ACTIVE</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
export default AdminDashboard;