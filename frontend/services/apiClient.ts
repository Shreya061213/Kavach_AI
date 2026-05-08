import { env } from "@/constants/env";

export async function getHealth() {
  const response = await fetch(`${env.apiUrl}/api/v1/health`);
  if (!response.ok) {
    throw new Error("Health request failed");
  }
  return response.json();
}
