import React, { useState } from 'react';
import {
    X,
    Settings,
    Bell,
    Palette,
    LayoutGrid,
    Database,
    Lock,
    UserCheck,
    User,
    Shield,
    Globe,
    Languages,
    Play,
    ChevronDown,
    Moon,
    Sun,
    Monitor,
    Trash2,
    Download,
    Terminal,
    MessageSquare,
    Type,
    Code
} from 'lucide-react';

const SettingsModal = ({ isOpen, onClose, settings, updateSettings, onClearMemory, onDeleteChats, onExportChats, availableModels }) => {
    const [activeTab, setActiveTab] = useState('General');

    if (!isOpen) return null;

    const tabs = [
        { id: 'General', label: 'General', icon: Settings },
        { id: 'Personalization', label: 'Personalization', icon: Palette },
        { id: 'Privacy & Data', label: 'Privacy & Data', icon: Database },
        { id: 'Advanced', label: 'Advanced', icon: Terminal },
    ];

    const handleInputChange = (field, value) => {
        updateSettings(field, value);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
            <div
                className="w-full max-w-3xl h-[650px] rounded-2xl flex flex-col lg:flex-row shadow-2xl overflow-hidden border animate-in zoom-in-95 duration-200 bg-[var(--settings-bg)] border-[var(--border-color)]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Sidebar */}
                <div className="w-full lg:w-64 p-4 flex flex-col bg-[var(--settings-sidebar)] border-r border-[var(--border-color)]">
                    <div className="flex items-center justify-between mb-8 px-2">
                        <h2 className="text-lg font-bold text-[var(--text-main)] flex items-center gap-2">
                            <Settings size={20} className="text-indigo-500" /> Settings
                        </h2>
                        <button onClick={onClose} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                    <nav className="flex lg:flex-col gap-1.5">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === tab.id
                                        ? 'bg-indigo-600/10 text-indigo-500 border border-indigo-500/20'
                                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--settings-item-hover)]'
                                        }`}
                                >
                                    <Icon size={18} />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto bg-[var(--settings-bg)] custom-scrollbar">
                    <div className="p-8">
                        {activeTab === 'General' && (
                            <div className="space-y-8">
                                <header className="mb-6 border-b border-[var(--border-color)] pb-4">
                                    <h3 className="text-xl font-black text-[var(--text-main)] tracking-tight">General Settings</h3>
                                    <p className="text-sm text-[var(--text-muted)] opacity-80">Basic user preferences and assistant behavior.</p>
                                </header>

                                <div className="space-y-6">
                                    {/* Appearance */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                                            <Moon size={14} /> Appearance
                                        </label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['light', 'dark', 'system'].map((mode) => (
                                                <button
                                                    key={mode}
                                                    onClick={() => handleInputChange('appearance', mode)}
                                                    className={`py-2.5 px-3 rounded-xl text-xs font-bold capitalize border transition-all ${settings.appearance === mode
                                                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                                                        : 'bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-muted)] hover:border-indigo-400'
                                                        }`}
                                                >
                                                    {mode === 'system' ? 'System Default' : mode + ' Mode'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Language */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                                            <Globe size={14} /> Language
                                        </label>
                                        <select
                                            value={settings.language}
                                            onChange={(e) => handleInputChange('language', e.target.value)}
                                            className="w-full bg-[var(--bg-input)] border border-[var(--border-color)] text-[var(--text-main)] text-sm font-medium rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/40 outline-none appearance-none cursor-pointer"
                                        >
                                            <option>English</option>
                                            <option>Spanish</option>
                                            <option>French</option>
                                            <option>German</option>
                                            <option>Hindi</option>
                                        </select>
                                    </div>

                                    {/* AI Model */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                                            <Monitor size={14} /> AI Model
                                        </label>
                                        <select
                                            value={settings.model || "llama3"}
                                            onChange={(e) => handleInputChange('model', e.target.value)}
                                            className="w-full bg-[var(--bg-input)] border border-[var(--border-color)] text-[var(--text-main)] text-sm font-medium rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/40 outline-none appearance-none cursor-pointer"
                                        >
                                            {availableModels && availableModels.length > 0 ? (
                                                availableModels.map(model => (
                                                    <option key={model} value={model}>{model}</option>
                                                ))
                                            ) : (
                                                <option value="llama3">llama3</option>
                                            )}
                                        </select>
                                    </div>

                                    {/* Response Length */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                                            <Type size={14} /> Response Length
                                        </label>
                                        <div className="flex gap-2">
                                            {['short', 'medium', 'detailed'].map((len) => (
                                                <button
                                                    key={len}
                                                    onClick={() => handleInputChange('responseLength', len)}
                                                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold capitalize border transition-all ${settings.responseLength === len
                                                        ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-500'
                                                        : 'bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-muted)]'
                                                        }`}
                                                >
                                                    {len}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Tone Style */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                                            <Play size={14} /> Tone Style
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {['professional', 'casual', 'friendly', 'technical'].map((tone) => (
                                                <button
                                                    key={tone}
                                                    onClick={() => handleInputChange('toneStyle', tone)}
                                                    className={`py-2.5 rounded-xl text-xs font-bold capitalize border transition-all ${settings.toneStyle === tone
                                                        ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-500'
                                                        : 'bg-[var(--bg-input)] border-[var(--border-color)] text-[var(--text-muted)]'
                                                        }`}
                                                >
                                                    {tone}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'Personalization' && (
                            <div className="space-y-8">
                                <header className="mb-6 border-b border-[var(--border-color)] pb-4">
                                    <h3 className="text-xl font-black text-[var(--text-main)] tracking-tight">Personalization</h3>
                                    <p className="text-sm text-[var(--text-muted)] opacity-80">Make the assistant work better for you.</p>
                                </header>

                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">User Name</label>
                                        <input
                                            type="text"
                                            value={settings.userName}
                                            onChange={(e) => handleInputChange('userName', e.target.value)}
                                            placeholder="e.g. Vinay"
                                            className="w-full bg-[var(--bg-input)] border border-[var(--border-color)] text-[var(--text-main)] text-sm font-medium rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/40 outline-none"
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">User Role</label>
                                        <input
                                            type="text"
                                            value={settings.userRole}
                                            onChange={(e) => handleInputChange('userRole', e.target.value)}
                                            placeholder="e.g. Student, Developer..."
                                            className="w-full bg-[var(--bg-input)] border border-[var(--border-color)] text-[var(--text-main)] text-sm font-medium rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/40 outline-none"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-[var(--settings-sidebar)] rounded-2xl border border-[var(--border-color)]">
                                        <div>
                                            <h4 className="text-sm font-bold text-[var(--text-main)]">Enable Memory</h4>
                                            <p className="text-[11px] text-[var(--text-muted)]">Assistant remembers previous messages.</p>
                                        </div>
                                        <button
                                            onClick={() => handleInputChange('memoryEnabled', !settings.memoryEnabled)}
                                            className={`w-12 h-6 rounded-full transition-all relative ${settings.memoryEnabled ? 'bg-indigo-600' : 'bg-gray-400'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${settings.memoryEnabled ? 'right-1' : 'left-1'}`}></div>
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">What should the assistant know about you?</label>
                                        <textarea
                                            value={settings.aboutMe}
                                            onChange={(e) => handleInputChange('aboutMe', e.target.value)}
                                            className="w-full bg-[var(--bg-input)] border border-[var(--border-color)] text-[var(--text-main)] text-sm font-medium rounded-xl p-3 h-24 resize-none focus:ring-2 focus:ring-indigo-500/40 outline-none"
                                            placeholder="Interests, goals, preferences..."
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">How should the assistant respond?</label>
                                        <textarea
                                            value={settings.respondHow}
                                            onChange={(e) => handleInputChange('respondHow', e.target.value)}
                                            className="w-full bg-[var(--bg-input)] border border-[var(--border-color)] text-[var(--text-main)] text-sm font-medium rounded-xl p-3 h-24 resize-none focus:ring-2 focus:ring-indigo-500/40 outline-none"
                                            placeholder="Structure, formatting, tone details..."
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'Privacy & Data' && (
                            <div className="space-y-8">
                                <header className="mb-6 border-b border-[var(--border-color)] pb-4">
                                    <h3 className="text-xl font-black text-[var(--text-main)] tracking-tight">Privacy & Data</h3>
                                </header>

                                <div className="space-y-4">
                                    <button
                                        onClick={onExportChats}
                                        className="w-full flex items-center justify-between p-4 bg-[var(--settings-sidebar)] hover:bg-[var(--settings-item-hover)] rounded-2xl border border-[var(--border-color)] transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Download size={20} className="text-[var(--text-muted)] group-hover:text-indigo-500 transition-colors" />
                                            <span className="text-sm font-bold text-[var(--text-main)]">Export Chats</span>
                                        </div>
                                    </button>

                                    <button
                                        onClick={onDeleteChats}
                                        className="w-full flex items-center justify-between p-4 bg-red-600/5 hover:bg-red-600/10 rounded-2xl border border-red-600/20 transition-all group"
                                    >
                                        <div className="flex items-center gap-3 text-red-500">
                                            <Trash2 size={20} />
                                            <span className="text-sm font-black uppercase tracking-wider">Delete All Chats</span>
                                        </div>
                                    </button>

                                    <button
                                        onClick={onClearMemory}
                                        className="w-full flex items-center justify-between p-4 bg-orange-600/5 hover:bg-orange-600/10 rounded-2xl border border-orange-600/20 transition-all group"
                                    >
                                        <div className="flex items-center gap-3 text-orange-500">
                                            <Database size={20} />
                                            <span className="text-sm font-black uppercase tracking-wider">Clear Memory</span>
                                        </div>
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'Advanced' && (
                            <div className="space-y-8">
                                <header className="mb-6 border-b border-[var(--border-color)] pb-4">
                                    <h3 className="text-xl font-black text-[var(--text-main)] tracking-tight">Advanced Settings</h3>
                                </header>

                                <div className="space-y-4">
                                    {[
                                        { id: 'codeFormatting', label: 'Enable Code Formatting', icon: Code },
                                        { id: 'markdown', label: 'Enable Markdown', icon: MessageSquare },
                                        { id: 'emojis', label: 'Enable Emojis', icon: Sun },
                                    ].map((item) => (
                                        <div key={item.id} className="flex items-center justify-between p-4 bg-[var(--settings-sidebar)] rounded-2xl border border-[var(--border-color)]">
                                            <div className="flex items-center gap-3">
                                                <item.icon size={20} className="text-indigo-500" />
                                                <span className="text-sm font-bold text-[var(--text-main)]">{item.label}</span>
                                            </div>
                                            <button
                                                onClick={() => handleInputChange(item.id, !settings[item.id])}
                                                className={`w-12 h-6 rounded-full transition-all relative ${settings[item.id] ? 'bg-indigo-600' : 'bg-gray-400'}`}
                                            >
                                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${settings[item.id] ? 'right-1' : 'left-1'}`}></div>
                                            </button>
                                        </div>
                                    ))}

                                    <div className="space-y-3 pt-4">
                                        <label className="text-xs font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
                                            <Terminal size={14} /> System Prompt Override (Admin)
                                        </label>
                                        <textarea
                                            value={settings.systemPromptOverride}
                                            onChange={(e) => handleInputChange('systemPromptOverride', e.target.value)}
                                            className="w-full bg-[var(--bg-input)] border border-red-500/20 text-[var(--text-main)] text-sm font-mono rounded-xl p-4 h-32 focus:ring-2 focus:ring-red-500/20 outline-none"
                                            placeholder="DANGER: Overrides all persona rules..."
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
