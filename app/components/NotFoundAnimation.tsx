"use client";

import Lottie from "lottie-react";
import error404Animation from "../../public/404 error.json";

// Loaded on demand by app/not-found.tsx. The root not-found boundary ships with
// the layout on every route, so lottie-web and this JSON must stay out of it.
export default function NotFoundAnimation() {
  return <Lottie animationData={error404Animation} loop={true} />;
}
