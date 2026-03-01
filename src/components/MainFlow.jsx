import React, { useState, useRef } from 'react';
import { generateTestCases } from '../utils/ai';
import { useToast } from './Toast';

const MainFlow = ({ aiKey, exportFormat = 'qmetry' }) => {
    const fileInputRef = useRef(null);
    const toast = useToast();

    const [uploadState, setUploadState] = useState({
        file: null,
        fileName: '',
        status: 'idle', // 'idle', 'uploading', 'success', 'error'
    });

    const [jiraStoryId, setJiraStoryId] = useState('');

    const [testTypes, setTestTypes] = useState({
        frontend: false,
        backend: false,
        performance: false,
    });

    const [downloadingFormat, setDownloadingFormat] = useState(null);

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setUploadState({ file, fileName: file.name, status: 'uploading' });
            setTimeout(() => {
                setUploadState({ file, fileName: file.name, status: 'success' });
            }, 1000);
        }
    };

    const handleTestTypeChange = (type) => {
        setTestTypes(prev => ({ ...prev, [type]: !prev[type] }));
    };

    const handleDownload = async () => {
        if (!uploadState.file) { toast('📁 Please upload a requirement document first.', 'warning'); return; }
        if (!jiraStoryId) { toast('🔖 Please enter a Jira Story ID to link your test cases.', 'warning'); return; }
        if (!testTypes.frontend && !testTypes.backend && !testTypes.performance) {
            toast('🧪 Select at least one test type to continue.', 'warning'); return;
        }
        if (!aiKey) { toast('🔑 Configure and test an AI API Key in the Settings panel first.', 'warning'); return; }

        setDownloadingFormat(exportFormat);
        try {
            const generatedContent = await generateTestCases(aiKey, uploadState.file, jiraStoryId, testTypes, exportFormat);
            const blob = new Blob([generatedContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `TestCases_${jiraStoryId}_${exportFormat}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            const lines = generatedContent.split('\n').length - 1;
            toast(`✅ ${lines} test case${lines !== 1 ? 's' : ''} generated & downloaded as ${exportFormat.toUpperCase()} CSV!`, 'success', 5000);
        } catch (error) {
            console.error('Failed to generate test cases', error);
            toast('❌ Generation failed — check your API key and try again.', 'error', 6000);
        } finally {
            setDownloadingFormat(null);
        }
    };

    const isFormComplete = uploadState.status === 'success' && jiraStoryId.length > 0 && (testTypes.frontend || testTypes.backend || testTypes.performance);

    const CheckIcon = () => (
        <svg style={{ width: '1rem', height: '1rem', color: 'var(--success-color)', flexShrink: 0 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', height: '100%' }}>

            {/* ── 3-Column Configuration Row ── */}
            <div className="config-grid">

                {/* Step 1: Upload Requirements */}
                <div className={`config-card ${uploadState.status === 'success' ? 'card-success' : 'card-active'}`}>
                    <div className="config-card-header">
                        <div className="step-badge">1</div>
                        <span>Upload Requirements</span>
                        {uploadState.status === 'success' && <CheckIcon />}
                    </div>

                    <input type="file" ref={fileInputRef} style={{ display: 'none' }}
                        onChange={handleFileUpload}
                        accept="*" />

                    <div className="upload-zone"
                        style={{ borderColor: uploadState.status === 'success' ? 'var(--success-color)' : '' }}
                        onClick={() => fileInputRef.current.click()}>
                        {uploadState.status === 'success' ? (
                            <>
                                <svg style={{ width: '1.5rem', height: '1.5rem', color: 'var(--success-color)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>
                                </svg>
                                <span className="upload-filename">{uploadState.fileName}</span>
                                <span className="upload-hint">Click to replace</span>
                            </>
                        ) : uploadState.status === 'uploading' ? (
                            <span className="upload-hint">Uploading...</span>
                        ) : (
                            <>
                                <svg style={{ width: '2rem', height: '2rem', color: 'var(--primary-color)', opacity: 0.8 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line>
                                </svg>
                                <span className="upload-label">Click or drag to upload</span>
                                <span className="upload-hint">Any file format supported</span>
                            </>
                        )}
                    </div>
                </div>

                {/* Step 2: Jira Story Details */}
                <div className={`config-card ${jiraStoryId ? 'card-success' : (uploadState.status === 'success' ? 'card-active' : '')}`}>
                    <div className="config-card-header">
                        <div className="step-badge">2</div>
                        <span>Jira Story Details</span>
                        {jiraStoryId && <CheckIcon />}
                    </div>

                    <div className="config-field">
                        <label className="field-label">Story ID</label>
                        <input
                            type="text"
                            placeholder="e.g. TEST-1234"
                            value={jiraStoryId}
                            onChange={(e) => setJiraStoryId(e.target.value)}
                            disabled={uploadState.status !== 'success'}
                            style={{ borderColor: jiraStoryId ? 'var(--success-color)' : '' }}
                        />
                        <span className="field-hint">Enter the Jira story identifier to link test cases</span>
                    </div>
                </div>

                {/* Step 3: Test Type Selection */}
                <div className={`config-card ${(testTypes.frontend || testTypes.backend || testTypes.performance) ? 'card-success' : (jiraStoryId ? 'card-active' : '')}`}>
                    <div className="config-card-header">
                        <div className="step-badge">3</div>
                        <span>Test Type Selection</span>
                        {(testTypes.frontend || testTypes.backend || testTypes.performance) && <CheckIcon />}
                    </div>

                    <div className="test-type-list" style={{ opacity: jiraStoryId ? 1 : 0.5 }}>
                        <label className={`test-type-item ${testTypes.frontend ? 'selected' : ''}`}
                            onClick={(e) => { e.preventDefault(); if (jiraStoryId) handleTestTypeChange('frontend'); }}>
                            <div className="test-type-icon frontend-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>
                                </svg>
                            </div>
                            <div className="test-type-info">
                                <div className="test-type-name">Frontend Testing</div>
                                <div className="test-type-desc">Form validation, UI interactions</div>
                            </div>
                            <input type="checkbox" checked={testTypes.frontend} readOnly disabled={!jiraStoryId} style={{ display: 'none' }} />
                            <div className={`test-type-check ${testTypes.frontend ? 'checked' : ''}`}></div>
                        </label>

                        <label className={`test-type-item ${testTypes.backend ? 'selected' : ''}`}
                            onClick={(e) => { e.preventDefault(); if (jiraStoryId) handleTestTypeChange('backend'); }}>
                            <div className="test-type-icon backend-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
                                </svg>
                            </div>
                            <div className="test-type-info">
                                <div className="test-type-name">Backend Testing</div>
                                <div className="test-type-desc">API & data integration</div>
                            </div>
                            <input type="checkbox" checked={testTypes.backend} readOnly disabled={!jiraStoryId} style={{ display: 'none' }} />
                            <div className={`test-type-check ${testTypes.backend ? 'checked' : ''}`}></div>
                        </label>

                        <label className={`test-type-item ${testTypes.performance ? 'selected' : ''}`}
                            onClick={(e) => { e.preventDefault(); if (jiraStoryId) handleTestTypeChange('performance'); }}>
                            <div className="test-type-icon perf-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                                </svg>
                            </div>
                            <div className="test-type-info">
                                <div className="test-type-name">Performance Impact</div>
                                <div className="test-type-desc">Load, stress & timing tests</div>
                            </div>
                            <input type="checkbox" checked={testTypes.performance} readOnly disabled={!jiraStoryId} style={{ display: 'none' }} />
                            <div className={`test-type-check ${testTypes.performance ? 'checked' : ''}`}></div>
                        </label>
                    </div>
                </div>
            </div>

            {/* ── Generate Action Row ── */}
            <div className="generate-bar">
                <div className="generate-status">
                    {isFormComplete ? (
                        <><span className="status-dot dot-green"></span> Ready — will export as <strong>{exportFormat === 'qmetry' ? 'Qmetry JSON' : 'Octane CSV'}</strong></>
                    ) : (
                        <><span className="status-dot dot-amber"></span> Complete all 3 steps to generate test cases</>
                    )}
                </div>
                <div className="generate-actions">
                    <button
                        className={`gen-btn ${downloadingFormat ? 'gen-btn-loading' : ''}`}
                        onClick={handleDownload}
                        disabled={downloadingFormat !== null || !isFormComplete}>
                        {downloadingFormat ? (
                            <><span className="spinner"></span> Generating…</>
                        ) : (
                            <><svg style={{ width: '1rem', height: '1rem' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> Export {exportFormat === 'qmetry' ? 'Qmetry' : 'Octane'}</>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MainFlow;
