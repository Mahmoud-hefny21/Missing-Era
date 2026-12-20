"use client";
import { createContext } from "react";
export const RefreshList = createContext<(() => void) | null>(null);
