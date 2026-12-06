import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Movie Booking" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return <h1 className="text-3xl font-bold underline">Welcome to home!</h1>;
}
