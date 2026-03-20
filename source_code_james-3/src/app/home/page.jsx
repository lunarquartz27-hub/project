"use client"; // required for client-side navigation

import { useEffect } from "react";

const Page = () => {
  useEffect(() => {
    // Redirect to Framer
    window.location.href = "https://thankful-travel-809723.framer.app";
  }, []);

  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500">Redirecting to Framer site...</p>
    </div>
  );
};

export default Page;
