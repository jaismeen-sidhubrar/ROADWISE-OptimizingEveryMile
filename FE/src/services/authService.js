import { api } from "./api";


export async function loginUser(credentials) {
  return api("/auth/login", {
    method: "POST",
    body: credentials,
  });
}

export async function signupUser(userData) {
  return api("/auth/signup", {
    method: "POST",
    body: userData,
  });
}