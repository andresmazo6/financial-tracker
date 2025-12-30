import React from 'react';
import { NavLink } from 'react-router-dom';

interface LayoutProps {
    children: React.ReactNode;
    toggleTheme: () => void;
    currentTheme: 'light' | 'dark';
}

export const Layout: React.FC<LayoutProps> = ({ children, toggleTheme, currentTheme }) => {
    return (
        <div className="layout" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
            <header className="app-header" style={{
                backgroundColor: 'var(--bg-card)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Banner Principal */}
                <div style={{
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid var(--border-subtle)'
                }}>
                    <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 700 }}>
                        <span style={{ color: 'var(--color-brand-cyan)' }}>Zen</span>Finance
                    </h1>
                    <button
                        onClick={toggleTheme}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            fontSize: '1.2rem',
                            padding: '0.5rem',
                            cursor: 'pointer'
                        }}
                        title="Cambiar Tema"
                    >
                        {currentTheme === 'light' ? '🌙' : '☀️'}
                    </button>
                </div>

                {/* Top Navigation */}
                <nav style={{
                    display: 'flex',
                    overflowX: 'auto',
                    padding: '0 1rem',
                    gap: '1.5rem',
                    scrollbarWidth: 'none'
                }}>
                    <NavItem to="/" label="Dashboard" />
                    <NavItem to="/income" label="Ingresos" />
                    <NavItem to="/investment" label="Inversiones" />
                    <NavItem to="/settings" label="Configuración" />
                </nav>
            </header>

            <main className="app-content" style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                {children}
            </main>
        </div>
    );
};

const NavItem = ({ to, label }: { to: string; label: string }) => (
    <NavLink
        to={to}
        className={({ isActive }) => isActive ? 'nav-item-active' : 'nav-item'}
        style={({ isActive }) => ({
            display: 'block',
            textDecoration: 'none',
            color: isActive ? 'var(--color-brand-blue)' : 'var(--text-tertiary)',
            fontSize: '0.9rem',
            fontWeight: 500,
            padding: '1rem 0',
            borderBottom: isActive ? '2px solid var(--color-brand-blue)' : '2px solid transparent',
            whiteSpace: 'nowrap',
            transition: 'color 0.2s, border-color 0.2s'
        })}
    >
        {label}
    </NavLink>
);
