import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    Accept: "application/ld+json",
    "Content-Type": "application/json",
  },
});
