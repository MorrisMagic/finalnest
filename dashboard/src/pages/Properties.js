import { useState, useEffect } from "react";
import api from "../api";

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("pending"); // 'pending' or 'all'
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all', 'approved', 'pending'

  useEffect(() => {
    fetchProperties();
  }, [filter, statusFilter, searchQuery]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const endpoint = filter === "pending" ? "/admin/pending-properties" : "/admin/all-properties";
      const response = await api.get(endpoint);
      let filteredProperties = response.data;
      
      // Apply status filter
      if (statusFilter === "approved") {
        filteredProperties = filteredProperties.filter(p => p.isApproved);
      } else if (statusFilter === "pending") {
        filteredProperties = filteredProperties.filter(p => !p.isApproved);
      }
      
      // Apply search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filteredProperties = filteredProperties.filter(p => 
          p.title.toLowerCase().includes(query) ||
          p.location.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
        );
      }
      
      setProperties(filteredProperties);
      
      // Fetch pending count separately
      if (filter === "all") {
        const pendingResponse = await api.get("/admin/pending-properties");
        setPendingCount(pendingResponse.data.length);
      } else {
        setPendingCount(response.data.length);
      }
      
      setError("");
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to fetch properties");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/approve-property/${id}`);
      fetchProperties();
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to approve property");
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Are you sure you want to reject and delete this property?")) {
      return;
    }
    
    try {
      await api.put(`/admin/reject-property/${id}`);
      fetchProperties();
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to reject property");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Properties Management</h2>
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Search properties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => {
              setFilter("pending");
              setStatusFilter("all");
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              filter === "pending"
                ? "border-indigo-500 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Pending Approval ({pendingCount})
          </button>
          <button
            onClick={() => {
              setFilter("all");
              setStatusFilter("all");
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              filter === "all"
                ? "border-indigo-500 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            All Properties ({properties.length})
          </button>
        </nav>
      </div>

      {/* Status Filter (only show when viewing all) */}
      {filter === "all" && (
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              statusFilter === "all"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setStatusFilter("approved")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              statusFilter === "approved"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setStatusFilter("pending")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              statusFilter === "pending"
                ? "bg-yellow-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Pending
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading properties...</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-gray-600">
            {filter === "pending" 
              ? "No pending properties to review" 
              : "No properties found"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <div
              key={property._id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Image */}
              {property.images && property.images.length > 0 && (
                <div className="aspect-video w-full overflow-hidden bg-gray-200">
                  <img
                    src={property.images[0].url}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Content */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {property.title}
                  </h3>
                  {property.isApproved && (
                    <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                      Approved
                    </span>
                  )}
                  {!property.isApproved && (
                    <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                      Pending
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {property.description}
                </p>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                  <span>{property.location}</span>
                  <span className="font-semibold text-gray-900">
                    ${property.price}/night
                  </span>
                </div>

                {property.host && (
                  <p className="text-xs text-gray-500 mb-3">
                    Host: {property.host.firstName} {property.host.lastName}
                  </p>
                )}

                {/* Actions */}
                {!property.isApproved && (
                  <div className="flex space-x-2 mt-4">
                    <button
                      onClick={() => handleApprove(property._id)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(property._id)}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {property.isApproved && (
                  <div className="mt-4">
                    <button
                      onClick={() => handleReject(property._id)}
                      className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

