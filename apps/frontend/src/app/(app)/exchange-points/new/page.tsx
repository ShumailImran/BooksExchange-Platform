import React from "react";
import { NewStallForm } from "@/components/stalls/NewStallForm";

export const metadata = {
  title: "Register a Community Stall | BooksExchange",
  description: "Register a physical book drop-off and exchange point in your community",
};

export default function NewExchangePointPage() {
  return <NewStallForm />;
}
