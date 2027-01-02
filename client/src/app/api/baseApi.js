import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  setCredentials,
  clearCredentials,
} from "../../features/auth/authSlice";

const baseUrl =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.accessToken;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

let refreshPromise = null;

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // Avoid infinite loop if refresh itself returns 401
    const url = typeof args === "string" ? args : args.url;
    if (url === "/auth/refresh" || url === "/auth/login") {
      return result;
    }

    // Deduplicate concurrent refresh requests
    if (!refreshPromise) {
      refreshPromise = rawBaseQuery(
        { url: "/auth/refresh", method: "POST" },
        api,
        extraOptions
      ).finally(() => {
        refreshPromise = null;
      });
    }

    const refreshResult = await refreshPromise;

    if (refreshResult.data?.data?.accessToken) {
      api.dispatch(
        setCredentials({
          user: refreshResult.data.data.user,
          accessToken: refreshResult.data.data.accessToken,
        })
      );
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      api.dispatch(clearCredentials());
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["User", "Restaurant", "Menu", "Cart", "Order", "Notification"],
  endpoints: (builder) => ({
    getHealth: builder.query({
      query: () => "/health",
    }),
    signup: builder.mutation({
      query: (body) => ({
        url: "/auth/signup",
        method: "POST",
        body,
      }),
    }),
    login: builder.mutation({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
    }),
    logout: builder.mutation({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
    }),
    refreshSession: builder.mutation({
      query: () => ({
        url: "/auth/refresh",
        method: "POST",
      }),
    }),
    googleAuth: builder.mutation({
      query: (body) => ({
        url: "/auth/google-auth",
        method: "POST",
        body,
      }),
    }),
    getMyRestaurants: builder.query({
      query: () => "/restaurants/owner/mine",
      providesTags: ["Restaurant"],
    }),
    getRestaurantById: builder.query({
      query: (id) => `/restaurants/${id}`,
      providesTags: (result, error, id) => [{ type: "Restaurant", id }],
    }),
    createRestaurant: builder.mutation({
      query: (formData) => ({
        url: "/restaurants",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Restaurant"],
    }),
    updateRestaurant: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/restaurants/${id}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: (result, error, { id }) => [
        "Restaurant",
        { type: "Restaurant", id },
      ],
    }),
    toggleRestaurantPause: builder.mutation({
      query: ({ id, isPaused }) => ({
        url: `/restaurants/${id}/pause`,
        method: "PATCH",
        body: { isPaused },
      }),
      invalidatesTags: (result, error, { id }) => [
        "Restaurant",
        { type: "Restaurant", id },
      ],
    }),
    getRestaurantMenu: builder.query({
      query: (restaurantId) => `/restaurants/${restaurantId}/menu`,
      providesTags: (result, error, restaurantId) => [
        { type: "Menu", id: restaurantId },
      ],
    }),
    addMenuItem: builder.mutation({
      query: ({ restaurantId, formData }) => ({
        url: `/restaurants/${restaurantId}/menu`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (result, error, { restaurantId }) => [
        { type: "Menu", id: restaurantId },
      ],
    }),
    updateMenuItem: builder.mutation({
      query: ({ itemId, formData }) => ({
        url: `/menu/${itemId}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: ["Menu"],
    }),
    toggleMenuItemAvailability: builder.mutation({
      query: ({ itemId, isAvailable }) => ({
        url: `/menu/${itemId}/availability`,
        method: "PATCH",
        body: { isAvailable },
      }),
      invalidatesTags: ["Menu"],
    }),
    deleteMenuItem: builder.mutation({
      query: (itemId) => ({
        url: `/menu/${itemId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Menu"],
    }),
    getRestaurantOrders: builder.query({
      query: ({ restaurantId, status, from, to }) => {
        const params = new URLSearchParams();
        if (status) params.set("status", status);
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        const qs = params.toString();
        return `/restaurants/${restaurantId}/orders${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Order"],
    }),
    getOwnerOrderById: builder.query({
      query: (orderId) => `/orders/${orderId}`,
      providesTags: (result, error, id) => [{ type: "Order", id }],
    }),
    acceptOrder: builder.mutation({
      query: (orderId) => ({ url: `/orders/${orderId}/accept`, method: "PATCH" }),
      invalidatesTags: ["Order"],
    }),
    rejectOrder: builder.mutation({
      query: ({ orderId, reason }) => ({
        url: `/orders/${orderId}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: ["Order"],
    }),
    prepareOrder: builder.mutation({
      query: (orderId) => ({ url: `/orders/${orderId}/prepare`, method: "PATCH" }),
      invalidatesTags: ["Order"],
    }),
    readyOrder: builder.mutation({
      query: (orderId) => ({ url: `/orders/${orderId}/ready`, method: "PATCH" }),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const {
  useGetHealthQuery,
  useSignupMutation,
  useLoginMutation,
  useLogoutMutation,
  useRefreshSessionMutation,
  useGoogleAuthMutation,
  useGetMyRestaurantsQuery,
  useGetRestaurantByIdQuery,
  useCreateRestaurantMutation,
  useUpdateRestaurantMutation,
  useToggleRestaurantPauseMutation,
  useGetRestaurantMenuQuery,
  useAddMenuItemMutation,
  useUpdateMenuItemMutation,
  useToggleMenuItemAvailabilityMutation,
  useDeleteMenuItemMutation,
  useGetRestaurantOrdersQuery,
  useGetOwnerOrderByIdQuery,
  useAcceptOrderMutation,
  useRejectOrderMutation,
  usePrepareOrderMutation,
  useReadyOrderMutation,
} = baseApi;
