import { api } from "./api";

export const getMyProfile = () => {
  return api("/auth/me");
};

export const updateMyProfile = (profileData) => {
  return api("/auth/me", {
    method: "PUT",
    body: profileData,
  });
};

export const deleteMyAccount = (password) => {
    return api("/auth/me", {
        method: "DELETE",
        body: { password },
    });
};

export async function geocodeAddress(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;

  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to locate address.");

  const results = await response.json();

  if (!results.length) {
    throw new Error("Could not locate that home address. Please check it.");
  }

  return {
    homeLat: Number(results[0].lat),
    homeLng: Number(results[0].lon),
  };
}
