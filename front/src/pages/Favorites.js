import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Favorites() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favoriteLoading, setFavoriteLoading] = useState({});

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchFavorites();
  }, [user, navigate]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const response = await api.get("/favorites");
      setFavorites(response.data.favorites || []);
      setError("");
    } catch (err) {
      console.error("Error fetching favorites:", err);
      setError("Failed to load your favorites");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (propertyId, e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      setFavoriteLoading(prev => ({ ...prev, [propertyId]: true }));
      await api.delete(`/favorites/${propertyId}`);
      setFavorites(prev => prev.filter(fav => (fav._id || fav) !== propertyId));
    } catch (err) {
      console.error("Error removing favorite:", err);
      alert(err.response?.data?.msg || "Failed to remove favorite");
    } finally {
      setFavoriteLoading(prev => ({ ...prev, [propertyId]: false }));
    }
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
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Favorites</h1>
          <p className="text-gray-600">Properties you've saved</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {favorites.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="w-24 h-24 mx-auto mb-4 text-gray-300">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
            <p className="text-gray-600 mb-6">Start exploring and save properties you love</p>
            <Link
              to="/"
              className="inline-block px-6 py-3 bg-[#FF385C] text-white rounded-lg hover:bg-[#E61E4D] transition-colors font-medium"
            >
              Explore Properties
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {favorites.map((property) => (
              <Link
                key={property._id}
                to={`/property/${property._id}`}
                className="block group"
              >
                <div className="flex flex-col gap-2 cursor-pointer">
                  <div className="relative overflow-hidden rounded-xl aspect-square">
                    <img
                      src={property.images && property.images[0] ? property.images[0].url : '/default-property.jpg'}
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <button
                      onClick={(e) => toggleFavorite(property._id, e)}
                      disabled={favoriteLoading[property._id]}
                      className="absolute top-3 right-3 p-2 bg-white rounded-full hover:scale-110 transition-transform text-[#FF385C]"
                    >
                      {favoriteLoading[property._id] ? (
                        <div className="w-4 h-4 border-2 border-gray-300 border-t-[#FF385C] rounded-full animate-spin"></div>
                      ) : (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-gray-900 truncate flex-1 mr-2">
                        {property.title}
                      </h3>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <svg className="w-4 h-4 text-[#FF385C]" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-sm font-medium">
                          {property.rating || "New"}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-500 text-sm truncate">{property.location}</p>
                    <p className="text-gray-500 text-sm">
                      {property.bedrooms} bedroom{property.bedrooms !== 1 ? 's' : ''} • {property.beds} bed{property.beds !== 1 ? 's' : ''}
                    </p>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">${property.price}</span>
                      <span className="text-gray-500 text-sm">night</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

