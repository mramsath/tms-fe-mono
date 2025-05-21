import { GetCountries, GetState, GetCity } from "react-country-state-city";

/**
 * Fetch all countries.
 * @returns {Promise<Array>}
 */
export const fetchCountries = async () => {
  try {
    const countries = await GetCountries();
    return countries;
  } catch (err) {
    console.error("Error fetching countries:", err);
    return [];
  }
};

/**
 * Fetch states by country ID.
 * @param {number|string} countryId
 * @returns {Promise<Array>}
 */
export const fetchStatesByCountry = async (countryId) => {
  if (!countryId) return [];
  try {
    const states = await GetState(parseInt(countryId));
    return states;
  } catch (err) {
    console.error("Error fetching states:", err);
    return [];
  }
};

/**
 * Fetch cities by country and state ID.
 * @param {number|string} countryId
 * @param {number|string} stateId
 * @returns {Promise<Array>}
 */
export const fetchCitiesByState = async (countryId, stateId) => {
  if (!countryId || !stateId) return [];
  try {
    const cities = await GetCity(parseInt(countryId), parseInt(stateId));
    return cities;
  } catch (err) {
    console.error("Error fetching cities:", err);
    return [];
  }
};
