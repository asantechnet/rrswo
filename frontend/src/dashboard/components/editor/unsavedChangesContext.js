import { createContext, useContext } from "react";

export const UnsavedChangesContext = createContext(null);
export function useUnsavedChangesRegistry() { return useContext(UnsavedChangesContext); }
