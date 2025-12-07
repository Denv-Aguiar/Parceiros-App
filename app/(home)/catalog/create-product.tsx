import React from "react";
import { useLocalSearchParams } from "expo-router";
import CreateProductScreen from "./create-products";

export default function CreateProductRoute() {
  const params = useLocalSearchParams();
  const { categoryId } = params;

  return <CreateProductScreen categoryId={categoryId as any} />;
}
