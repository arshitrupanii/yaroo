import { create } from 'zustand'

const DEFAULT_THEME = "halloween";

const getInitialTheme = () => {
    const storedTheme = localStorage.getItem("chat-theme");

    if (!storedTheme) {
        localStorage.setItem("chat-theme", DEFAULT_THEME);
        return DEFAULT_THEME;
    }

    return storedTheme;
};

export const Usethemes = create((set)=>({
    theme : getInitialTheme(),
    
    setTheme : (theme) => {
        localStorage.setItem("chat-theme" , theme)
        set({theme})
    }
}))
