import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function MyProperties() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchProperties();
  }, [user, navigate]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const response = await api.get("/properties/user/my-properties");
      setProperties(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching properties:", err);
      setError("Failed to load your properties");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (property) => {
    if (!property.isApproved) {
      return (
        <span className="px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
          Pending Approval
        </span>
      );
    }
    if (!property.isAvailable) {
      return (
        <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
          Unavailable
        </span>
      );
    }
    return (
      <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
        Active
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF385C]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#FF385C] rounded-full"></div>
              <span className="text-xl font-bold text-[#FF385C]">NestAway</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Browse Properties
              </Link>
              <Link
                to="/create-property"
                className="px-4 py-2 bg-[#FF385C] text-white rounded-full hover:bg-[#E61E4D] transition-colors text-sm font-medium"
              >
                + Add New Property
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Properties</h1>
          <p className="text-gray-600">Manage your property listings</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {properties.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="w-24 h-24 mx-auto mb-4 text-gray-300">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No properties yet</h3>
            <p className="text-gray-600 mb-6">Start sharing your space with travelers around the world</p>
            <Link
              to="/create-property"
              className="inline-block px-6 py-3 bg-[#FF385C] text-white rounded-lg hover:bg-[#E61E4D] transition-colors font-medium"
            >
              Create Your First Listing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <div
                key={property._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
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
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-1 flex-1">
                      {property.title}
                    </h3>
                    {getStatusBadge(property)}
                  </div>

                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {property.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span>{property.location}</span>
                    <span className="font-semibold text-gray-900">
                      ${property.price}/night
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <span>{property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
                    <span>•</span>
                    <span>{property.beds} bed{property.beds !== 1 ? 's' : ''}</span>
                    <span>•</span>
                    <span>{property.bathrooms} bath{property.bathrooms !== 1 ? 's' : ''}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to={`/property/${property._id}`}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-center"
                    >
                      View
                    </Link>
                    {!property.isApproved && (
                      <span className="flex-1 px-4 py-2 text-sm text-gray-500 text-center">
                        Waiting for approval
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {properties.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="text-3xl font-bold text-gray-900">{properties.length}</div>
              <div className="text-sm text-gray-600 mt-1">Total Properties</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="text-3xl font-bold text-green-600">
                {properties.filter(p => p.isApproved && p.isAvailable).length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Active Listings</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="text-3xl font-bold text-yellow-600">
                {properties.filter(p => !p.isApproved).length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Pending Approval</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

