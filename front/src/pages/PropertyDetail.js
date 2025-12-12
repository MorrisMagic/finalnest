import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    fetchProperty();
    if (user) {
      checkFavorite();
    }
  }, [id, user]);

  const fetchProperty = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/properties/${id}`);
      setProperty(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching property:", err);
      setError("Property not found or not available");
    } finally {
      setLoading(false);
    }
  };

  const checkFavorite = async () => {
    try {
      const response = await api.get(`/favorites/check/${id}`);
      setIsFavorited(response.data.isFavorited);
    } catch (err) {
      console.error("Error checking favorite:", err);
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setFavoriteLoading(true);
      if (isFavorited) {
        await api.delete(`/favorites/${id}`);
        setIsFavorited(false);
      } else {
        await api.post(`/favorites/${id}`);
        setIsFavorited(true);
      }
    } catch (err) {
      console.error("Error toggling favorite:", err);
      alert(err.response?.data?.msg || "Failed to update favorite");
    } finally {
      setFavoriteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF385C]"></div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The property you're looking for doesn't exist."}</p>
          <Link
            to="/"
            className="px-6 py-3 bg-[#FF385C] text-white rounded-lg hover:bg-[#E61E4D] transition-colors"
          >
            Go Back Home
          </Link>
        </div>
      </div>
    );
  }

  const amenitiesLabels = {
    wifi: "WiFi",
    kitchen: "Kitchen",
    parking: "Parking",
    pool: "Pool",
    "hot-tub": "Hot Tub",
    washer: "Washer",
    dryer: "Dryer",
    ac: "Air Conditioning",
    heating: "Heating",
    workspace: "Workspace",
    tv: "TV",
    bbq: "BBQ Grill",
    fireplace: "Fireplace"
  };

  const roomTypeLabels = {
    "entire-home": "Entire home",
    "private-room": "Private room",
    "shared-room": "Shared room"
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 sticky top-0 bg-white z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#FF385C] rounded-full"></div>
              <span className="text-xl font-bold text-[#FF385C]">NestAway</span>
            </Link>
            <Link
              to="/"
              className="px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              Back to Search
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Title and Location */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
          <div className="flex items-center gap-4 text-gray-600">
            <div className="flex items-center gap-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{property.location}</span>
            </div>
            {property.rating > 0 && (
              <div className="flex items-center gap-1">
                <svg className="w-5 h-5 text-[#FF385C]" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="font-medium">{property.rating.toFixed(1)}</span>
                {property.reviews && property.reviews.length > 0 && (
                  <span className="text-gray-500">({property.reviews.length} reviews)</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Image Gallery */}
        {property.images && property.images.length > 0 && (
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 rounded-2xl overflow-hidden">
              <div className="md:row-span-2">
                <img
                  src={property.images[0].url}
                  alt={property.title}
                  className="w-full h-full object-cover aspect-square md:aspect-auto md:h-[600px]"
                />
              </div>
              {property.images.slice(1, 5).map((image, index) => (
                <div key={index} className="hidden md:block">
                  <img
                    src={image.url}
                    alt={`${property.title} ${index + 2}`}
                    className="w-full h-full object-cover aspect-square"
                  />
                </div>
              ))}
            </div>
            {property.images.length > 5 && (
              <button
                onClick={() => setCurrentImageIndex(0)}
                className="mt-2 px-4 py-2 bg-black bg-opacity-50 text-white rounded-lg hover:bg-opacity-70 transition-colors"
              >
                Show all {property.images.length} photos
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2">
            {/* Host Info */}
            <div className="border-b border-gray-200 pb-8 mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">
                    {roomTypeLabels[property.roomType]} hosted by {property.host?.firstName} {property.host?.lastName}
                  </h2>
                  <div className="flex items-center gap-4 text-gray-600 text-sm">
                    <span>{property.maxGuests} guests</span>
                    <span>•</span>
                    <span>{property.bedrooms} bedroom{property.bedrooms !== 1 ? 's' : ''}</span>
                    <span>•</span>
                    <span>{property.beds} bed{property.beds !== 1 ? 's' : ''}</span>
                    <span>•</span>
                    <span>{property.bathrooms} bathroom{property.bathrooms !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="border-b border-gray-200 pb-8 mb-8">
              <h3 className="text-xl font-semibold mb-4">About this place</h3>
              <p className="text-gray-700 whitespace-pre-line">{property.description}</p>
            </div>

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="border-b border-gray-200 pb-8 mb-8">
                <h3 className="text-xl font-semibold mb-4">What this place offers</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {property.amenities.map((amenity, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-gray-700">{amenitiesLabels[amenity] || amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {property.reviews && property.reviews.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-6">
                  {property.reviews.length} Review{property.reviews.length !== 1 ? 's' : ''}
                </h3>
                <div className="space-y-6">
                  {property.reviews.map((review, index) => (
                    <div key={index} className="border-b border-gray-200 pb-6">
                      <div className="flex items-center gap-4 mb-2">
                        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-gray-600 font-semibold">
                            {review.user?.firstName?.[0]}{review.user?.lastName?.[0]}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold">
                            {review.user?.firstName} {review.user?.lastName}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-5 h-5 ${i < review.rating ? 'text-[#FF385C]' : 'text-gray-300'}`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      {review.comment && <p className="text-gray-700">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 border border-gray-200 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-2xl font-bold">${property.price}</span>
                  <span className="text-gray-600"> / night</span>
                </div>
                {property.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <svg className="w-5 h-5 text-[#FF385C]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-medium">{property.rating.toFixed(1)}</span>
                  </div>
                )}
              </div>

              <button
                onClick={toggleFavorite}
                disabled={favoriteLoading}
                className={`w-full mb-4 px-6 py-3 rounded-lg font-medium transition-colors ${
                  isFavorited
                    ? 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    : 'border-2 border-gray-900 text-gray-900 hover:bg-gray-50'
                }`}
              >
                {favoriteLoading ? "Loading..." : isFavorited ? "❤️ Saved" : "♡ Save"}
              </button>

              <button
                className="w-full px-6 py-3 bg-[#FF385C] text-white rounded-lg hover:bg-[#E61E4D] transition-colors font-medium"
              >
                Reserve
              </button>

              <p className="text-center text-sm text-gray-600 mt-4">
                You won't be charged yet
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

