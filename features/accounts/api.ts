import type { Account, AccountRequest } from "./types"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

function getHeaders(token: string | null): HeadersInit {
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

export async function getAccounts(): Promise<Account[]> {
  const token = getToken()
  const res = await fetch(`${API_URL}/api/accounts`, {
    headers: getHeaders(token),
  })

  if (!res.ok) throw new Error("Failed to fetch accounts")
  return res.json()
}

export async function getAccount(id: number): Promise<Account> {
  const token = getToken()
  const res = await fetch(`${API_URL}/api/accounts/${id}`, {
    headers: getHeaders(token),
  })

  if (!res.ok) throw new Error("Failed to fetch account")
  return res.json()
}

export async function createAccount(data: AccountRequest): Promise<Account> {
  const token = getToken()
  const res = await fetch(`${API_URL}/api/accounts`, {
    method: "POST",
    headers: getHeaders(token),
    body: JSON.stringify(data),
  })

  if (!res.ok) throw new Error("Failed to create account")
  return res.json()
}

export async function updateAccount(id: number, data: AccountRequest): Promise<Account> {
  const token = getToken()
  const res = await fetch(`${API_URL}/api/accounts/${id}`, {
    method: "PUT",
    headers: getHeaders(token),
    body: JSON.stringify(data),
  })

  if (!res.ok) throw new Error("Failed to update account")
  return res.json()
}

export async function deleteAccount(id: number): Promise<void> {
  const token = getToken()
  const res = await fetch(`${API_URL}/api/accounts/${id}`, {
    method: "DELETE",
    headers: getHeaders(token),
  })

  if (!res.ok) throw new Error("Failed to delete account")
}
