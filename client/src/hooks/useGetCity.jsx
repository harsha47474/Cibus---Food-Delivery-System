import React, { useEffect } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setCity } from "../redux/userSlice";

export default function useGetCity() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const geoApiKey = import.meta.env.VITE_GEOAPIKEY;

  useEffect(() => {
    if (!userData) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;

          const result = await axios.get(
            `https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&apiKey=${geoApiKey}`,
          );

          const props = result?.data?.features?.[0]?.properties;
          const city =
            props?.city ||
            props?.town ||
            props?.village ||
            props?.county ||
            props?.state_district;

          if (city) {
            dispatch(setCity(city));
          }
        } catch (error) {
          console.error("Error fetching city:", error);
        }
      },
      (error) => {
        console.error("Geolocation error:", error.message);
      },
    );
  }, [userData, dispatch, geoApiKey]);
}
