import { type RouteConfig, index, layout } from "@react-router/dev/routes";

export default [
  layout("layouts/customer-layout.tsx", [index("routes/customer/home.tsx")]),
] satisfies RouteConfig;
