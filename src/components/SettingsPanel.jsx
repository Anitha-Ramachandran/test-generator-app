import React, { useState, useEffect } from 'react';
import { testAIConnection } from '../utils/ai';
import { useToast } from './Toast';

const JIRA_KEY = 'tg_jira_config';
const AI_KEY = 'tg_ai_config';
const EXPORT_KEY = 'tg_export_format';

const loadFromStorage = (key, defaults) => {
    try {
        const stored = localStorage.getItem(key);
        return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
    } catch {
        return defaults;
    }
};

const SettingsPanel = ({ onJiraConnect, onAIConnect, onFormatChange }) => {
    const toast = useToast();
    const [jiraState, setJiraState] = useState(() =>
        loadFromStorage(JIRA_KEY, { url: '', projectKey: '', email: '', apiKey: '', status: 'idle' })
    );

    const [aiState, setAiState] = useState(() =>
        loadFromStorage(AI_KEY, { apiKey: '', baseURL: '', model: 'gpt-4o', status: 'idle' })
    );

    const [exportFormat, setExportFormat] = useState(() =>
        localStorage.getItem(EXPORT_KEY) || 'qmetry'
    );

    // Restore AI connection badge on mount if a key was previously saved
    useEffect(() => {
        if (aiState.apiKey && aiState.status === 'success' && onAIConnect) {
            onAIConnect({ apiKey: aiState.apiKey, baseURL: aiState.baseURL || undefined, model: aiState.model || 'gpt-4o' });
        }
        // Restore export format
        if (onFormatChange) onFormatChange(localStorage.getItem(EXPORT_KEY) || 'qmetry');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleJiraChange = (e) => {
        const updated = { ...jiraState, [e.target.name]: e.target.value, status: 'idle' };
        setJiraState(updated);
        const { status: _, ...toSave } = updated;
        localStorage.setItem(JIRA_KEY, JSON.stringify(toSave));
    };

    const handleAiChange = (e) => {
        const updated = { ...aiState, [e.target.name]: e.target.value, status: 'idle' };
        setAiState(updated);
        const { status: _, ...toSave } = updated;
        localStorage.setItem(AI_KEY, JSON.stringify(toSave));
    };

    const handleFormatChange = (e) => {
        const fmt = e.target.value;
        setExportFormat(fmt);
        localStorage.setItem(EXPORT_KEY, fmt);
        if (onFormatChange) onFormatChange(fmt);
    };

    const testJiraConnection = () => {
        if (!jiraState.url || !jiraState.projectKey || !jiraState.email || !jiraState.apiKey) {
            toast('📝 Please fill in all Jira configuration fields.', 'warning');
            return;
        }

        setJiraState(prev => ({ ...prev, status: 'testing' }));

        // Simulate API call
        setTimeout(() => {
            // Dummy validation logic: if projectKey is 'FAIL', simulate error
            if (jiraState.projectKey.toUpperCase() === 'FAIL') {
                const updated = { ...jiraState, status: 'error' };
                setJiraState(updated);
                const { status: _, ...toSave } = updated;
                localStorage.setItem(JIRA_KEY, JSON.stringify({ ...toSave, status: 'error' }));
                if (onJiraConnect) onJiraConnect(false);
                toast('❌ Jira connection failed. Check your project key and credentials.', 'error');
            } else {
                const updated = { ...jiraState, status: 'success' };
                setJiraState(updated);
                localStorage.setItem(JIRA_KEY, JSON.stringify(updated));
                if (onJiraConnect) onJiraConnect(true);
                toast('🎉 Jira connected successfully!', 'success');
            }
        }, 1500);
    };

    const handleAiTest = async () => {
        if (!aiState.apiKey) {
            toast('🔑 Please enter an AI API Key.', 'warning');
            return;
        }

        setAiState(prev => ({ ...prev, status: 'testing' }));

        // Call real API test
        const aiConfig = {
            apiKey: aiState.apiKey,
            baseURL: aiState.baseURL || undefined,
            model: aiState.model || 'gpt-4o'
        };
        const isValid = await testAIConnection(aiConfig);

        if (isValid) {
            const updated = { ...aiState, status: 'success' };
            setAiState(updated);
            localStorage.setItem(AI_KEY, JSON.stringify(updated));
            if (onAIConnect) onAIConnect(aiConfig);
            toast('🤖 AI connected! Ready to generate test cases.', 'success');
        } else {
            const updated = { ...aiState, status: 'error' };
            setAiState(updated);
            localStorage.setItem(AI_KEY, JSON.stringify(updated));
            if (onAIConnect) onAIConnect(null);
            toast('❌ AI connection failed. Check your API key and model name.', 'error');
        }
    };

    return (
        <div className="flex-col w-full">
            {/* JIRA Configuration */}
            <div className={`glass-panel ${jiraState.status === 'success' ? 'active' : ''}`}>
                <div className="panel-header header-settings">
                    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    JIRA Configuration
                    {jiraState.status === 'success' && <span className="status-badge status-success" style={{ marginLeft: 'auto' }}>JIRA Connection Success</span>}
                    {jiraState.status === 'error' && <span className="status-badge status-error" style={{ marginLeft: 'auto' }}>JIRA Connection Failed</span>}
                </div>
                <div className="panel-content flex-col" style={{ gap: '0.5rem' }}>
                    <div className="form-group w-full">
                        <label>Enter JIRA URL</label>
                        <input type="text" name="url" value={jiraState.url} onChange={handleJiraChange} placeholder="https://your-domain.atlassian.net" />
                    </div>
                    <div className="form-group w-full">
                        <label>Project Key</label>
                        <input type="text" name="projectKey" value={jiraState.projectKey} onChange={handleJiraChange} placeholder="e.g. TEST" />
                    </div>
                    <div className="form-group w-full">
                        <label>Email ID</label>
                        <input type="email" name="email" value={jiraState.email} onChange={handleJiraChange} placeholder="user@example.com" />
                    </div>
                    <div className="form-group w-full">
                        <label>JIRA API Key</label>
                        <input type="password" name="apiKey" value={jiraState.apiKey} onChange={handleJiraChange} placeholder="••••••••••••" />
                    </div>

                    <div className="flex-col w-full mt-1">
                        <button
                            className={`btn w-full ${jiraState.status === 'testing' ? 'btn-outline' : ''}`}
                            onClick={testJiraConnection}
                            disabled={jiraState.status === 'testing'}
                        >
                            {jiraState.status === 'testing' ? 'Testing...' : 'Test JIRA Connection'}
                        </button>
                    </div>
                </div>
            </div>

            {/* AI Configuration */}
            <div className={`glass-panel mt-1 ${aiState.status === 'success' ? 'active' : ''}`}>
                <div className="panel-header header-ai">
                    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                    AI Configuration
                    {aiState.status === 'success' && <span className="status-badge status-success" style={{ marginLeft: 'auto' }}>AI Connection Success</span>}
                    {aiState.status === 'error' && <span className="status-badge status-error" style={{ marginLeft: 'auto' }}>AI Connection Failed</span>}
                </div>
                <div className="panel-content flex-col" style={{ gap: '0.5rem' }}>
                    <div className="form-group w-full">
                        <label>AI API Key</label>
                        <input type="password" name="apiKey" value={aiState.apiKey} onChange={handleAiChange} placeholder="sk-..." />
                    </div>
                    <div className="form-group w-full">
                        <label>Model Name</label>
                        <input type="text" name="model" value={aiState.model} onChange={handleAiChange} placeholder="e.g. gpt-4o" />
                    </div>
                    <div className="form-group w-full">
                        <label>Custom Base URL (Optional)</label>
                        <input type="text" name="baseURL" value={aiState.baseURL} onChange={handleAiChange} placeholder="e.g. https://api.groq.com/openai/v1" />
                    </div>
                    <div className="flex-col w-full mt-1">
                        <button
                            className={`btn w-full ${aiState.status === 'testing' ? 'btn-outline' : ''}`}
                            onClick={handleAiTest}
                            disabled={aiState.status === 'testing'}
                        >
                            {aiState.status === 'testing' ? 'Testing...' : 'Test AI Connection'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Export Format */}
            <div className="glass-panel mt-1">
                <div className="panel-header header-settings">
                    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Export Format
                </div>
                <div className="panel-content flex-col" style={{ gap: '0.5rem' }}>
                    <div className="form-group w-full">
                        <label>Select Format</label>
                        <select
                            name="exportFormat"
                            value={exportFormat}
                            onChange={handleFormatChange}
                            style={{
                                width: '100%',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '0.5rem',
                                border: '1px solid var(--border-color)',
                                background: 'var(--input-bg, #1e2030)',
                                color: 'var(--text-primary)',
                                fontSize: '0.875rem',
                                outline: 'none',
                                cursor: 'pointer',
                            }}
                        >
                            <option value="qmetry">Qmetry (CSV)</option>
                            <option value="octane">Octane (CSV)</option>
                        </select>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-0.25rem' }}>
                        {exportFormat === 'qmetry'
                            ? 'Exports .csv — columns: Test Case Name, Description, Precondition, Test Steps, Expected Result, Status'
                            : 'Exports .csv — columns: name, description, steps, phase, owner'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default SettingsPanel;
