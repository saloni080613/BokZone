import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'sepia';

type ThemeProviderProps = {
    children: React.ReactNode;
    defaultTheme?: Theme;
};

type ThemeProviderState = {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    fontSize: 'small' | 'medium' | 'large';
    setFontSize: (size: 'small' | 'medium' | 'large') => void;
};

const initialState: ThemeProviderState = {
    theme: 'light',
    setTheme: () => null,
    fontSize: 'medium',
    setFontSize: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
    children,
    defaultTheme = 'light',
}: ThemeProviderProps) {
    const [theme, setTheme] = useState<Theme>(defaultTheme);
    const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark', 'sepia');
        root.classList.add(theme);

        // Custom font sizing variables
        const fontSizes = {
            small: '14px',
            medium: '16px',
            large: '18px',
        };
        root.style.setProperty('--base-font-size', fontSizes[fontSize]);
    }, [theme, fontSize]);

    return (
        <ThemeProviderContext.Provider value={{ theme, setTheme, fontSize, setFontSize }}>
            {children}
        </ThemeProviderContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext);
    if (context === undefined)
        throw new Error('useTheme must be used within a ThemeProvider');
    return context;
};
