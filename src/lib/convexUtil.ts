"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export type Role = "admin" | "developer" | "member";

// === Auth ===
export function useMe() {
  return useQuery(api.users.me);
}

// === Pricing (clearrailpricing) ===
export function usePricingList(tag?: string) {
  return useQuery(api.pricing.list, tag ? { tag } : {});
}

export function useUpsertPricing() {
  return useMutation(api.pricing.upsert);
}

export function useDeletePricing() {
  return useMutation(api.pricing.remove);
}

// === Connectors ===
export function useConnectorsAll() {
  return useQuery(api.connectors.listAll, {});
}

export function useCreateFinish() {
  return useMutation(api.connectors.createFinish);
}

export function useDeleteFinish() {
  return useMutation(api.connectors.deleteFinish);
}

export function useCreateOption() {
  return useMutation(api.connectors.createOption);
}

export function useDeleteOption() {
  return useMutation(api.connectors.deleteOption);
}

export function useUpsertConnectorPrice() {
  return useMutation(api.connectors.upsertPrice);
}

export function useDeleteConnectorPrice() {
  return useMutation(api.connectors.deletePrice);
}

// === Customers ===
export function useCustomersAll() {
  return useQuery(api.customers.listAll, {});
}

export function useCreateCustomer() {
  return useMutation(api.customers.create);
}

// === Employee Calculator Entries ===
export function useEmployeeEntriesMine() {
  return useQuery(api.employeeEntries.listMine, {});
}

export function useEmployeeEntry(
  id: Id<"employeeCalculatorEntries"> | undefined,
) {
  return useQuery(api.employeeEntries.getById, id ? { id } : "skip");
}

export function useCreateEmployeeEntry() {
  return useMutation(api.employeeEntries.create);
}

export function useUpdateEmployeeEntry() {
  return useMutation(api.employeeEntries.update);
}

export function useDeleteEmployeeEntry() {
  return useMutation(api.employeeEntries.remove);
}
