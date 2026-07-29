import { createContext, useContext } from "react";

export const ThemeCtx = createContext(null);
export const ProjectModalCtx = createContext(null);
export const TaskFilterCtx = createContext(null);
export const ToastCtx = createContext(null);
export const AuthCtx = createContext(null);

export const useTheme = () => useContext(ThemeCtx);
export const useProjectModal = () => useContext(ProjectModalCtx);
export const useTaskFilter = () => useContext(TaskFilterCtx);
export const useToast = () => useContext(ToastCtx);
export const useAuth = () => useContext(AuthCtx);
