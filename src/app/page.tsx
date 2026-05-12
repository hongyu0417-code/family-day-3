"use client";

import { useState, useEffect } from "react";

// Haversine formula to calculate distance between two coordinates in meters
function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // Earth's radius in meters
  const toRadians = (deg: number) => (deg * Math.PI) / 180;
  
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
      
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// 🎯 SET YOUR TARGET LOCATIONS HERE! 🎯
const TARGET_LOCATIONS = [
  { id: 1, lat: 3.116249, lng: 101.657090 },
  { id: 2, lat: 3.115858, lng: 101.656544 },
  { id: 3, lat: 3.116361, lng: 101.656222 },
];

export default function Home() {
  const [tracking, setTracking] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let watchId: number;

    if (tracking) {
      if (!("geolocation" in navigator)) {
        setError("Geolocation is not supported by your browser");
        setTracking(false);
        return;
      }

      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const distances = TARGET_LOCATIONS.map(target =>
            getDistanceInMeters(latitude, longitude, target.lat, target.lng)
          );
          const minDist = Math.min(...distances);
          setDistance(minDist);
          setError(null);
        },
        (err) => {
          setError(err.message);
        },
        {
          enableHighAccuracy: true, // Use GPS if available
          maximumAge: 0,
          timeout: 5000,
        }
      );
    }

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [tracking]);

  const startTracking = () => {
    setTracking(true);
    setError(null);
  };
  
  const stopTracking = () => {
    setTracking(false);
    setDistance(null);
  };

  // Determine UI state based on distance
  let bgColor = "bg-slate-900"; // Default dark theme
  let message = "Find the Secret Target";
  let animateClass = "";

  if (distance !== null) {
    if (distance > 1000) {
      bgColor = "bg-blue-600";
      message = "You are far away!";
    } else if (distance > 500) {
      bgColor = "bg-yellow-500";
      message = "Getting closer...";
    } else if (distance > 100) {
      bgColor = "bg-orange-500";
      message = "You are close!";
    } else {
      // <= 100m
      bgColor = "bg-red-600";
      message = "Target is right around here!";
      animateClass = "animate-pulse";
    }
  }

  return (
    <main className={`min-h-[100dvh] flex flex-col items-center justify-center p-6 transition-colors duration-1000 ${bgColor} ${animateClass}`}>
      <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl text-center border border-white/20">
        <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight drop-shadow-md">
          Waypoint Tracker
        </h1>
        
        {!tracking ? (
          <div className="space-y-6">
            <p className="text-white/90 text-lg font-medium">
              Ready to find the target? Start tracking to see how close you are!
            </p>
            <button
              onClick={startTracking}
              className="w-full bg-white text-gray-900 font-bold text-xl py-5 px-8 rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 transition-all"
            >
              Start Tracking
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="p-6 bg-black/25 rounded-2xl border border-black/10">
              <h2 className="text-white/80 text-sm uppercase tracking-widest font-bold mb-2">
                Status
              </h2>
              <p className="text-3xl font-black text-white drop-shadow-md leading-tight">
                {message}
              </p>
            </div>
            
            {distance !== null && (
              <div className="py-2">
                <p className="text-white/80 text-sm uppercase tracking-widest font-bold mb-1">
                  Current Distance
                </p>
                <p className="text-7xl font-black text-white drop-shadow-xl font-mono tabular-nums tracking-tighter">
                  {distance > 1000 ? (distance / 1000).toFixed(2) : distance}
                  <span className="text-3xl font-bold text-white/70 ml-2 tracking-normal">
                    {distance > 1000 ? "km" : "m"}
                  </span>
                </p>
              </div>
            )}
            
            {error && (
              <div className="bg-red-500/80 text-white p-4 rounded-xl text-sm font-bold border border-red-400 shadow-lg">
                Error: {error}
              </div>
            )}

            <button
              onClick={stopTracking}
              className="w-full bg-black/40 hover:bg-black/50 text-white font-bold text-lg py-4 px-8 rounded-2xl active:scale-95 transition-all border border-white/20"
            >
              Stop Tracking
            </button>
          </div>
        )}
      </div>
      
      <p className="fixed bottom-6 text-white/60 text-sm font-medium text-center px-4 max-w-sm drop-shadow-md">
        Make sure location permissions are enabled for this browser.
      </p>
    </main>
  );
}
