import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  layout("layouts/customer-layout.tsx", [
    index("routes/customer/home.tsx"),
    route("movies/:movieId/shows", "routes/customer/movie-details.tsx"),
    route("my-bookings", "routes/customer/my-bookings.tsx"),
  ]),

  route("admin", "routes/admin/dashboard.tsx"),
] satisfies RouteConfig;
