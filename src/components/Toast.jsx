import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

const ICONS = {
    success: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    ),
    error: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
    ),
    warning: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    info: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
    ),
};

const STYLES = {
    success: { accent: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
    error: { accent: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)' },
    warning: { accent: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)' },
    info: { accent: '#3b82f6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)' },
};

let _id = 0;

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const toast = useCallback((message, type = 'info', duration = 4000) => {
        const id = ++_id;
        setToasts(prev => [...prev, { id, message, type, exiting: false }]);
        setTimeout(() => {
            // Mark as exiting (slide-out animation)
            setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, 350);
        }, duration);
    }, []);

    const dismiss = useCallback((id) => {
        setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 350);
    }, []);

    return (
        <ToastContext.Provider value={toast}>
            {children}
            {/* Toast container — top-right */}
            <div style={{
                position: 'fixed', top: '1.25rem', right: '1.25rem',
                zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.6rem',
                pointerEvents: 'none',
            }}>
                {toasts.map(t => {
                    const s = STYLES[t.type];
                    return (
                        <div
                            key={t.id}
                            onClick={() => dismiss(t.id)}
                            style={{
                                pointerEvents: 'all',
                                display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                                padding: '0.85rem 1.1rem',
                                minWidth: '300px', maxWidth: '420px',
                                background: `linear-gradient(135deg, ${s.bg}, rgba(13,17,23,0.92))`,
                                border: `1px solid ${s.border}`,
                                borderLeft: `3px solid ${s.accent}`,
                                borderRadius: '12px',
                                backdropFilter: 'blur(20px)',
                                WebkitBackdropFilter: 'blur(20px)',
                                boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04), 0 0 20px ${s.accent}22`,
                                cursor: 'pointer',
                                animation: t.exiting
                                    ? 'toastOut 0.35s cubic-bezier(0.4,0,1,1) forwards'
                                    : 'toastIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
                                userSelect: 'none',
                            }}
                        >
                            {/* Icon */}
                            <div style={{
                                color: s.accent, flexShrink: 0,
                                width: '1.2rem', height: '1.2rem', marginTop: '1px',
                            }}>
                                {ICONS[t.type]}
                            </div>

                            {/* Message */}
                            <div style={{ flex: 1 }}>
                                <div style={{
                                    fontSize: '0.875rem', fontWeight: 600,
                                    color: '#f8fafc', lineHeight: 1.4,
                                }}>
                                    {t.message}
                                </div>
                                <div style={{
                                    fontSize: '0.72rem', color: 'rgba(148,163,184,0.7)',
                                    marginTop: '2px',
                                }}>
                                    Click to dismiss
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div style={{
                                position: 'absolute', bottom: 0, left: 0, right: 0,
                                height: '2px', borderRadius: '0 0 12px 12px',
                                background: `linear-gradient(to right, ${s.accent}, transparent)`,
                                animation: t.exiting ? 'none' : 'toastBar 4s linear forwards',
                                opacity: 0.7,
                            }} />
                        </div>
                    );
                })}
            </div>

            <style>{`
                @keyframes toastIn {
                    from { opacity: 0; transform: translateX(110%) scale(0.94); }
                    to   { opacity: 1; transform: translateX(0)   scale(1);    }
                }
                @keyframes toastOut {
                    from { opacity: 1; transform: translateX(0)   scale(1);    }
                    to   { opacity: 0; transform: translateX(110%) scale(0.94); }
                }
                @keyframes toastBar {
                    from { width: 100%; }
                    to   { width: 0%;   }
                }
            `}</style>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
    return ctx;
};
