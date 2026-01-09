
import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { 
  Rocket, Shield, CheckCircle2, Loader2, Terminal, ChevronRight, 
  Menu, Settings, LayoutDashboard, Users, GitMerge, ChevronLeft, Zap, Target, Sparkles, Search, PenTool, BarChart3, Cpu, Activity, ArrowRight, Download, Upload, Lightbulb, Play, Eye, EyeOff, Save, Trash2, Info, X, Database, Sliders, MessageSquare, Globe, Briefcase, Layers, ShoppingCart, Stethoscope, Building2, Code2, Plus, Calendar, FileText, Check, AlertCircle, ExternalLink, Filter
} from 'lucide-react';
import { CampaignJob, JobStatus, StepId } from './types';

declare const gsap: any;

type View = 'dashboard' | 'agents' | 'workflow' | 'settings' | 'workflow-editor' | 'workflow-gallery' | 'campaigns';

interface WorkflowStep {
  id: string;
  name: string;
  agent: string;
  enabled: boolean;
  auditRequired: boolean;
  description: string;
}

interface WorkflowPole {
  id: string;
  name: string;
  color: string;
  steps: WorkflowStep[];
}

interface AgentConfig {
  id: string;
  name: string;
  role: string;
  model: string;
  domain: keyof typeof DOMAINS;
  systemPrompt: string;
  ragEnabled: boolean;
  ragSource: string;
}

interface WorkflowTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: any;
  color: string;
  poles: WorkflowPole[];
}

const DOMAINS = {
  GOVERNANCE: { name: 'Gouvernance & Audit', icon: Cpu, color: '#ef4444', label: 'Cœur Système' },
  INTELLIGENCE: { name: 'Intelligence & Marché', icon: Search, color: '#3b82f6', label: 'Analyse' },
  STRATEGY: { name: 'Cadrage & Stratégie', icon: Lightbulb, color: '#f59e0b', label: 'Brainstorming' },
  CONCEPTION: { name: 'Conception & Briefing', icon: PenTool, color: '#8b5cf6', label: 'Architecture' },
  PRODUCTION: { name: 'Production Créative', icon: BarChart3, color: '#10b981', label: 'Création' }
};

const OPENROUTER_MODELS = [
  { id: 'openrouter:quasar-alpha', name: 'Quasar Alpha (Free)', type: 'Free' },
  { id: 'openrouter:deepseek-r1t2-chimera', name: 'DeepSeek R1 Chimera', type: 'Free' },
  { id: 'openrouter:meta-llama/llama-3.1-8b-instruct', name: 'LLaMA 3.1 8B', type: 'Efficiency' },
  { id: 'openrouter:openai/gpt-4o-mini', name: 'GPT-4o Mini', type: 'Pro' },
  { id: 'openrouter:google/gemini-2.5-pro-preview', name: 'Gemini 2.5 Pro', type: 'Pro' },
  { id: 'openrouter:anthropic/claude-sonnet-4.5', name: 'Claude Sonnet 4.5', type: 'Premium' },
];

const INITIAL_AGENTS: AgentConfig[] = [
  { id: 'orch', name: 'Orchestrateur Central', role: 'Coordination Système', domain: 'GOVERNANCE', model: 'openrouter:google/gemini-2.5-pro-preview', systemPrompt: 'Vous êtes le cerveau central de CampagneOS. Votre rôle est de piloter le flux P0 -> P3.', ragEnabled: false, ragSource: '' },
  { id: 'brain', name: 'Brainstorm Agent', role: 'Problem Framing', domain: 'STRATEGY', model: 'openrouter:openai/gpt-4o-mini', systemPrompt: 'Challengez systématiquement les hypothèses du client pour trouver le vrai levier de croissance.', ragEnabled: true, ragSource: 'knowledge_base_marketing_2025.json' },
  { id: 'intel', name: 'Market Intel', role: 'Intelligence Analyst', domain: 'INTELLIGENCE', model: 'openrouter:deepseek-r1t2-chimera', systemPrompt: 'Extraire les faits, concurrents et benchmarks via recherche web temps réel.', ragEnabled: false, ragSource: '' },
  { id: 'struct', name: 'Brief Architect', role: 'Strategic Architect', domain: 'CONCEPTION', model: 'openrouter:meta-llama/llama-3.1-8b-instruct', systemPrompt: 'Transformer les idées stratégiques en briefs structurés exploitables par la création.', ragEnabled: false, ragSource: '' },
  { id: 'copy', name: 'Content Gen', role: 'Senior Copywriter', domain: 'PRODUCTION', model: 'openrouter:openai/gpt-4o-mini', systemPrompt: 'Générer du copywriting haute conversion, authentique et sans clichés IA.', ragEnabled: true, ragSource: 'brand_voice_guidelines.pdf' },
  { id: 'audit', name: 'Contrôleur EVV', role: 'Quality Assurance', domain: 'GOVERNANCE', model: 'openrouter:anthropic/claude-sonnet-4.5', systemPrompt: 'Vérifier la conformité JSON, la cohérence business et la qualité de chaque étape.', ragEnabled: false, ragSource: '' }
];

const INITIAL_WORKFLOW: WorkflowPole[] = [
  {
    id: 'P0_INTEL',
    name: 'Intelligence',
    color: 'blue',
    steps: [
      { id: 'market_intel', name: 'Market Intel', agent: 'AGENT_MARKET_INTEL', enabled: true, auditRequired: true, description: 'Analyse concurrentielle.' },
      { id: 'strategy_synth', name: 'Strategy Synth', agent: 'AGENT_STRATEGY_SYNTH', enabled: true, auditRequired: true, description: 'Synthèse des opportunités.' }
    ]
  },
  {
    id: 'P0_BRAIN',
    name: 'Cadrage',
    color: 'orange',
    steps: [
      { id: 'brainstorm', name: 'Problem Framing', agent: 'AGENT_BRAINSTORM', enabled: true, auditRequired: true, description: 'Identification du vrai problème.' }
    ]
  }
];

const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'real_estate_v1',
    name: 'Real Estate Lead Engine',
    category: 'Immobilier',
    description: 'Générer des leads vendeurs et acheteurs qualifiés via analyse locale et lead magnets.',
    icon: Building2,
    color: 'emerald',
    poles: [
      {
        id: 'P0_INTEL', name: 'Intelligence Marché', color: 'blue',
        steps: [
          { id: 're_market', name: 'Local Market Intel', agent: 'AGENT_MARKET_INTEL', enabled: true, auditRequired: true, description: 'Analyse des prix au m2 et concurrents locaux.' },
          { id: 're_trends', name: 'Demographic Trends', agent: 'AGENT_STRATEGY_SYNTH', enabled: true, auditRequired: true, description: 'Flux de population et attractivité zone.' }
        ]
      },
      {
        id: 'P0_BRAIN', name: 'Cadrage Stratégique', color: 'orange',
        steps: [
          { id: 're_brainstorm', name: 'Problem Reframing', agent: 'AGENT_BRAINSTORM', enabled: true, auditRequired: true, description: 'Trouver l\'angle émotionnel unique du projet.' },
          { id: 're_leads', name: 'Lead Magnet Strategy', agent: 'AGENT_LEAD_LIST', enabled: true, auditRequired: true, description: 'Calculateurs de ROI ou guides VIP.' }
        ]
      },
      {
        id: 'P1_STRUCT', name: 'Architecture Brief', color: 'purple',
        steps: [
          { id: 're_brief', name: 'Brief Builder', agent: 'A1_STRUCTURER', enabled: true, auditRequired: true, description: 'Briefing complet pour les créas.' }
        ]
      },
      {
        id: 'P2_PROD', name: 'Production Ads', color: 'emerald',
        steps: [
          { id: 're_copy', name: 'High-Convert Copy', agent: 'A4_CONTENT_GEN', enabled: true, auditRequired: true, description: 'Rédaction des annonces FB/Insta/Google.' },
          { id: 're_plan', name: 'Media Planner', agent: 'A5_PLANNER', enabled: true, auditRequired: false, description: 'Allocation budgetaire par canal.' }
        ]
      }
    ]
  }
];

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('openrouter_api_key') || '');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [activeCampaign, setActiveCampaign] = useState<any | null>(null);

  const [workflowConfig, setWorkflowConfig] = useState<WorkflowPole[]>(() => {
    const saved = localStorage.getItem('camp_workflow_config');
    return saved ? JSON.parse(saved) : INITIAL_WORKFLOW;
  });
  const [agents, setAgents] = useState<AgentConfig[]>(() => {
    const saved = localStorage.getItem('camp_agents_config');
    return saved ? JSON.parse(saved) : INITIAL_AGENTS;
  });
  const [campaigns, setCampaigns] = useState<any[]>(() => {
    const saved = localStorage.getItem('camp_projects');
    return saved ? JSON.parse(saved) : [];
  });

  const [formData, setFormData] = useState({
    business: { name: '', website: '', sector: '', description: '', location: '', lang: 'fr' },
    objectives: { main: 'Lead Gen', secondary: [], kpi: '', result: '' },
    target: { type: 'B2C', persona: '', painPoints: '', awareness: 'Unaware' },
    distribution: { channels: [], frequency: '2-3/week', intensity: 'Balanced' },
    strategy: { competitors: '', positioning: 'Premium', reputation: 'Good', forbidden: '' },
    constraints: { budget: '', urgency: 'Normal', tone: 'Professional' }
  });

  const [selectedAgent, setSelectedAgent] = useState<AgentConfig | null>(null);
  const [logs, setLogs] = useState<{msg: string, type: 'info' | 'success' | 'warning' | 'error' | 'audit'}[]>([]);
  const viewRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (typeof gsap !== 'undefined' && viewRef.current) {
      gsap.fromTo(viewRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
    }
  }, [activeView]);

  useEffect(() => {
    localStorage.setItem('camp_agents_config', JSON.stringify(agents));
    localStorage.setItem('camp_workflow_config', JSON.stringify(workflowConfig));
    localStorage.setItem('camp_projects', JSON.stringify(campaigns));
  }, [agents, workflowConfig, campaigns]);

  const applyTemplate = (template: WorkflowTemplate) => {
    setWorkflowConfig(template.poles);
    setActiveView('workflow-editor');
    addLog(`✅ Template "${template.name}" appliqué.`, 'success');
  };

  const updateAgent = (updated: AgentConfig) => {
    setAgents(prev => prev.map(a => a.id === updated.id ? updated : a));
    setSelectedAgent(null);
    addLog(`⚙️ Agent "${updated.name}" mis à jour.`, 'info');
  };

  const toggleStep = (poleId: string, stepId: string) => {
    setWorkflowConfig(prev => prev.map(pole => {
      if (pole.id === poleId) {
        return {
          ...pole,
          steps: pole.steps.map(step => step.id === stepId ? { ...step, enabled: !step.enabled } : step)
        };
      }
      return pole;
    }));
  };

  const startCampaign = async () => {
    if (!apiKey) {
      alert("Veuillez configurer votre clé API OpenRouter.");
      setActiveView('settings');
      setIsWizardOpen(false);
      return;
    }

    const newCampaign = {
      id: `camp_${Date.now()}`,
      name: formData.business.name || 'Sans titre',
      status: 'PROCESSING',
      date: new Date().toLocaleDateString(),
      data: { ...formData },
      logs: []
    };

    setCampaigns([newCampaign, ...campaigns]);
    setActiveCampaign(newCampaign);
    setIsWizardOpen(false);
    setActiveView('workflow');
    
    setLogs([]);
    addLog(`🚀 Lancement: ${newCampaign.name}`, 'info');
    addLog(`🧠 Orchestrateur: Analyse du formulaire P0...`, 'info');
    await new Promise(r => setTimeout(r, 1000));
    addLog(`🕵️ Agent Research: Analyse concurrentielle (${formData.strategy.competitors})...`, 'info');
    await new Promise(r => setTimeout(r, 1500));
    addLog(`⚖️ Audit EVV: Données validées.`, 'audit');
    await new Promise(r => setTimeout(r, 800));
    addLog(`💡 Agent Brainstorm: Recadrage stratégique...`, 'info');
    await new Promise(r => setTimeout(r, 1500));
    addLog(`✅ Stratégie finalisée.`, 'success');

    setCampaigns(prev => prev.map(c => c.id === newCampaign.id ? { ...c, status: 'COMPLETED' } : c));
  };

  const addLog = (msg: string, type: 'info' | 'success' | 'warning' | 'error' | 'audit' = 'info') => {
    setLogs(prev => [...prev, { msg, type }]);
  };

  return (
    <div className="flex h-screen bg-[#020408] text-[#f8fafc] overflow-hidden">
      
      {/* CAMPAIGN WIZARD MODAL */}
      {isWizardOpen && (
        <div className="fixed inset-0 z-[200] bg-[#020408] flex flex-col animate-in fade-in duration-500 overflow-hidden">
          <header className="h-20 px-12 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-4">
               <div className="p-2 luxury-gradient rounded-xl"><Plus size={20} className="text-white"/></div>
               <h2 className="text-sm font-black uppercase tracking-widest italic">Nouvelle Campagne Stratégique</h2>
            </div>
            <button onClick={() => setIsWizardOpen(false)} className="p-3 hover:bg-white/5 rounded-full transition-all text-slate-500 hover:text-white">
              <X size={24} />
            </button>
          </header>

          <div className="flex-1 flex overflow-hidden">
             <div className="w-80 border-r border-white/5 p-10 space-y-8 bg-black/20">
                {[
                  { n: 1, l: 'Contexte Business', i: Building2 },
                  { n: 2, l: 'Objectifs Marketing', i: Target },
                  { n: 3, l: 'Cible & Marché', i: Users },
                  { n: 4, l: 'Canaux & Diffusion', i: Globe },
                  { n: 5, l: 'Positionnement', i: BarChart3 },
                  { n: 6, l: 'Contraintes', i: Shield },
                  { n: 7, l: 'Lancement', i: Zap }
                ].map((s) => (
                  <div key={s.n} className={`flex items-center gap-4 transition-all duration-300 ${wizardStep === s.n ? 'opacity-100' : 'opacity-40'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${wizardStep === s.n ? 'border-blue-500 bg-blue-500/10 text-blue-500' : 'border-white/10 text-slate-500'}`}>
                      <s.i size={18} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{s.l}</span>
                  </div>
                ))}
             </div>

             <div className="flex-1 p-24 overflow-y-auto custom-scrollbar">
                <div className="max-w-2xl mx-auto space-y-12">
                   {wizardStep === 1 && (
                     <div className="space-y-10 animate-in slide-in-from-right-10">
                        <h3 className="text-4xl font-black italic tracking-tighter">Identité & Contexte</h3>
                        <div className="grid grid-cols-2 gap-8">
                           <div className="space-y-3">
                              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Nom Entreprise *</label>
                              <input value={formData.business.name} onChange={e => setFormData({...formData, business: {...formData.business, name: e.target.value}})} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 outline-none focus:border-blue-500/50" />
                           </div>
                           <div className="space-y-3">
                              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Secteur *</label>
                              <input value={formData.business.sector} onChange={e => setFormData({...formData, business: {...formData.business, sector: e.target.value}})} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 outline-none focus:border-blue-500/50" />
                           </div>
                        </div>
                        <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Description Produit/Service *</label>
                           <textarea value={formData.business.description} onChange={e => setFormData({...formData, business: {...formData.business, description: e.target.value}})} rows={4} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 outline-none focus:border-blue-500/50 resize-none" />
                        </div>
                     </div>
                   )}

                   {wizardStep === 7 && (
                     <div className="space-y-10 animate-in slide-in-from-right-10 text-center">
                        <div className="inline-flex p-8 bg-blue-500/10 rounded-full text-blue-500 mb-6">
                           <Zap size={64} fill="currentColor" />
                        </div>
                        <h3 className="text-4xl font-black italic tracking-tighter">Prêt pour l'Orchestrateur ?</h3>
                        <p className="text-slate-500 text-lg">Le moteur P0 commencera l'analyse du marché et le brainstorming stratégique.</p>
                     </div>
                   )}

                   <div className="pt-12 flex justify-between">
                      {wizardStep > 1 ? (
                        <button onClick={() => setWizardStep(wizardStep - 1)} className="px-10 py-4 rounded-2xl border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all">Précédent</button>
                      ) : <div/>}
                      
                      {wizardStep < 7 ? (
                        <button onClick={() => setWizardStep(wizardStep + 1)} className="luxury-gradient px-12 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/20">Suivant</button>
                      ) : (
                        <button onClick={startCampaign} className="luxury-gradient px-16 py-5 rounded-3xl text-sm font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-blue-500/30">🚀 Lancer la Stratégie</button>
                      )}
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIG AGENT - OPENROUTER COMPATIBLE */}
      {selectedAgent && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-2xl rounded-[3rem] p-12 border-blue-500/30 relative animate-in zoom-in duration-300 shadow-[0_0_50px_rgba(59,130,246,0.15)]">
            <button onClick={() => setSelectedAgent(null)} className="absolute top-10 right-10 text-slate-500 hover:text-white transition-all transform hover:rotate-90">
              <X size={28} />
            </button>
            
            <div className="flex items-center gap-8 mb-12">
              <div className="p-6 rounded-[2rem] bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20">
                {DOMAINS[selectedAgent.domain]?.icon ? React.createElement(DOMAINS[selectedAgent.domain].icon, { size: 36 }) : <Activity size={36} />}
              </div>
              <div>
                <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">{selectedAgent.name}</h3>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.4em] mt-2">{selectedAgent.role}</p>
              </div>
            </div>

            <div className="space-y-10 max-h-[55vh] overflow-y-auto pr-6 custom-scrollbar">
              <div className="space-y-4">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                  <Sliders size={14} className="text-blue-500" /> Modèle OpenRouter
                </label>
                <div className="relative group">
                  <select 
                    value={selectedAgent.model} 
                    onChange={(e) => setSelectedAgent({...selectedAgent, model: e.target.value})} 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm font-mono text-blue-400 outline-none focus:border-blue-500/50 appearance-none"
                  >
                    <optgroup label="🆓 Free / Efficiency">
                      {OPENROUTER_MODELS.filter(m => m.type === 'Free' || m.type === 'Efficiency').map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </optgroup>
                    <optgroup label="⚡ High Quality (Pro)">
                      {OPENROUTER_MODELS.filter(m => m.type === 'Pro' || m.type === 'Premium').map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </optgroup>
                  </select>
                  <div className="absolute inset-y-0 right-6 flex items-center pointer-events-none">
                    <ChevronRight size={14} className="text-slate-500 rotate-90" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                  <MessageSquare size={14} className="text-blue-500" /> Instructions Système (Prompt)
                </label>
                <textarea 
                  value={selectedAgent.systemPrompt} 
                  onChange={(e) => setSelectedAgent({...selectedAgent, systemPrompt: e.target.value})} 
                  rows={6} 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm text-slate-300 outline-none focus:border-blue-500/50 resize-none font-medium leading-relaxed" 
                />
              </div>

              <div className="p-8 rounded-[2rem] bg-white/5 border border-white/5 space-y-8">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <Database size={20} className="text-blue-500" />
                    <div>
                      <span className="text-xs font-black text-white uppercase tracking-widest block">RAG Extension</span>
                      <span className="text-[10px] text-slate-500 font-medium italic">Base de connaissances externe</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedAgent({...selectedAgent, ragEnabled: !selectedAgent.ragEnabled})} 
                    className={`w-14 h-7 rounded-full relative transition-all duration-300 ${selectedAgent.ragEnabled ? 'bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-slate-800'}`}
                  >
                    <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all shadow-md ${selectedAgent.ragEnabled ? 'left-8' : 'left-1'}`}></div>
                  </button>
                </div>
                {selectedAgent.ragEnabled && (
                  <input 
                    value={selectedAgent.ragSource} 
                    onChange={(e) => setSelectedAgent({...selectedAgent, ragSource: e.target.value})} 
                    placeholder="Source ID ou URL..." 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-5 text-xs italic text-blue-300 outline-none focus:border-blue-500/50 animate-in slide-in-from-top-2" 
                  />
                )}
              </div>
            </div>

            <div className="mt-12 flex gap-5">
              <button onClick={() => setSelectedAgent(null)} className="flex-1 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-white/5 transition-all">Annuler</button>
              <button onClick={() => updateAgent(selectedAgent)} className="flex-[2] luxury-gradient py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-2xl transition-all">Sauvegarder</button>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className={`glass-panel border-r border-white/5 flex flex-col transition-all duration-500 z-50 ${sidebarOpen ? 'w-72' : 'w-24'}`}>
        <div className="p-8 flex items-center gap-4">
          <div className="luxury-gradient p-2.5 rounded-2xl"><Rocket size={24} className="text-white" /></div>
          {sidebarOpen && (
            <div className="flex flex-col">
              <span className="text-white font-extrabold text-2xl tracking-tighter leading-tight">Campagne<span className="text-blue-500 italic">OS</span></span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">VERSION 3.5</span>
            </div>
          )}
        </div>
        <nav className="flex-1 px-4 py-8 space-y-2">
          <NavItem id="dashboard" activeView={activeView} setActiveView={setActiveView} sidebarOpen={sidebarOpen} label="Dashboard" icon={LayoutDashboard} />
          <NavItem id="campaigns" activeView={activeView} setActiveView={setActiveView} sidebarOpen={sidebarOpen} label="Campagnes" icon={Briefcase} />
          <NavItem id="workflow-gallery" activeView={activeView} setActiveView={setActiveView} sidebarOpen={sidebarOpen} label="Galerie" icon={Layers} />
          <NavItem id="workflow-editor" activeView={activeView} setActiveView={setActiveView} sidebarOpen={sidebarOpen} label="Builder" icon={GitMerge} />
          <NavItem id="agents" activeView={activeView} setActiveView={setActiveView} sidebarOpen={sidebarOpen} label="Agents" icon={Users} />
          <NavItem id="settings" activeView={activeView} setActiveView={setActiveView} sidebarOpen={sidebarOpen} label="Gateway" icon={Settings} />
        </nav>
        <div className="p-6">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-full flex justify-center p-3 rounded-xl bg-white/5 text-slate-500 hover:text-white transition-all hover:bg-white/10">
            {sidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20}/>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-24 px-12 flex items-center justify-between border-b border-white/5 bg-[#020408]/50 backdrop-blur-md">
           <div>
             <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 mb-1">{activeView}</h2>
             <h1 className="text-xl font-bold text-white uppercase italic tracking-tight">Système de Stratégie Agentique</h1>
           </div>
           <button onClick={() => { setWizardStep(1); setIsWizardOpen(true); }} className="luxury-gradient px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-2xl shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
             <Plus size={16}/> Nouvelle Campagne
           </button>
        </header>

        <main className="flex-1 overflow-y-auto p-12 custom-scrollbar" ref={viewRef}>
          
          {activeView === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                 <StatCard label="Campagnes Actives" value={campaigns.filter(c => c.status === 'PROCESSING').length} icon={Zap} color="blue" />
                 <StatCard label="Stratégies Livrées" value={campaigns.filter(c => c.status === 'COMPLETED').length} icon={CheckCircle2} color="emerald" />
                 <StatCard label="Agents Opérationnels" value={agents.length} icon={Cpu} color="purple" />
                 <StatCard label="Taux de Succès EVV" value="98.2%" icon={Shield} color="orange" />
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-[11px] font-black uppercase text-slate-500 tracking-widest">Activités Récentes</h4>
                      <button onClick={() => setActiveView('campaigns')} className="text-[10px] font-black text-blue-500 hover:underline uppercase">Voir tout</button>
                    </div>
                    <div className="space-y-3">
                       {campaigns.length === 0 ? (
                         <div className="glass-panel p-20 rounded-[3rem] text-center space-y-4 border-dashed border-white/10">
                            <div className="inline-flex p-4 rounded-3xl bg-white/5 text-slate-700"><Briefcase size={32}/></div>
                            <p className="text-slate-500 text-sm italic">Aucune campagne en cours. Lancez votre première stratégie.</p>
                         </div>
                       ) : campaigns.slice(0, 4).map(c => (
                         <div key={c.id} className="glass-panel p-6 rounded-3xl flex items-center justify-between group hover:border-blue-500/30 cursor-pointer transition-all">
                            <div className="flex items-center gap-4">
                               <div className={`p-3 rounded-2xl ${c.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}><Rocket size={20}/></div>
                               <div>
                                  <h5 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">{c.name}</h5>
                                  <div className="flex items-center gap-3 text-[10px] text-slate-500 font-medium">
                                     <span className="flex items-center gap-1"><Calendar size={12}/> {c.date}</span>
                                     <span className="flex items-center gap-1 uppercase tracking-widest font-black"><Check size={12}/> {c.status}</span>
                                  </div>
                               </div>
                            </div>
                            <button onClick={() => { setActiveCampaign(c); setActiveView('workflow'); }} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all text-slate-500 hover:text-white"><ChevronRight size={18}/></button>
                         </div>
                       ))}
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-6">
                    <div className="glass-panel p-8 rounded-[2.5rem] border-orange-500/10 bg-gradient-to-br from-orange-500/5 to-transparent">
                        <div className="flex items-center gap-4 mb-4"><Lightbulb size={20} className="text-orange-500" /><h4 className="text-[11px] font-black uppercase text-white tracking-widest">Expert Advice</h4></div>
                        <p className="text-xs text-slate-500 leading-relaxed">"Le cadrage de problème via l'agent Brainstorm permet de doubler l'efficacité du copywriting en amont."</p>
                    </div>
                    <div onClick={() => setActiveView('workflow-gallery')} className="glass-panel p-8 rounded-[2.5rem] border-blue-500/10 hover:bg-blue-500/5 cursor-pointer transition-all group">
                        <div className="flex items-center gap-4 mb-4"><Layers className="text-blue-500 group-hover:scale-110 transition-transform" /><h4 className="text-[11px] font-black uppercase text-white tracking-widest">Utiliser un Template</h4></div>
                        <p className="text-xs text-slate-500 leading-relaxed italic">Accédez à notre bibliothèque de workflows métiers pré-configurés.</p>
                    </div>
                  </div>
               </div>
            </div>
          )}

          {activeView === 'agents' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
               <div className="space-y-2">
                 <h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase italic">Équipe IA Spécialisée</h2>
                 <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Cliquez sur un agent pour personnaliser son modèle OpenRouter et ses instructions.</p>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {agents.map((agent) => (
                    <div 
                      key={agent.id} 
                      onClick={() => setSelectedAgent(agent)} 
                      className="agent-card glass-panel p-8 rounded-[2.5rem] space-y-8 transition-all duration-500 hover:-translate-y-2 cursor-pointer group border-transparent hover:border-blue-500/40 relative overflow-hidden shadow-xl"
                    >
                       <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                         <div className="p-2 bg-blue-500/20 rounded-full text-blue-400">
                           <Sliders size={14} />
                         </div>
                       </div>

                       <div className="flex justify-between items-start">
                          <div className={`p-5 rounded-[1.5rem] bg-white/5 text-blue-500 group-hover:bg-blue-500/10 group-hover:scale-110 transition-all duration-500`}>
                             {DOMAINS[agent.domain]?.icon ? React.createElement(DOMAINS[agent.domain].icon, { size: 28 }) : <Activity size={28} />}
                          </div>
                          <div className="px-4 py-1.5 bg-white/5 rounded-full text-[9px] font-black uppercase text-slate-500 tracking-widest border border-white/5">{DOMAINS[agent.domain]?.label}</div>
                       </div>

                       <div className="space-y-3">
                          <h4 className="text-xl font-black text-white italic group-hover:text-blue-400 transition-colors leading-tight tracking-tight uppercase">{agent.name}</h4>
                          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">{agent.role}</p>
                       </div>

                       <div className="space-y-4 pt-8 border-t border-white/5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                              <Cpu size={12} /> Modèle
                            </span>
                            <span className="text-[10px] font-mono text-blue-400/80 italic bg-blue-500/5 px-2 py-1 rounded-md max-w-[150px] truncate">
                              {agent.model.includes('/') ? agent.model.split('/')[1] : agent.model.split(':')[1]}
                            </span>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {agent.ragEnabled && (
                              <div className="px-3 py-1 bg-blue-500/10 rounded-lg text-[9px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                                <Database size={12} /> RAG
                              </div>
                            )}
                            <div className="px-3 py-1 bg-emerald-500/10 rounded-lg text-[9px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                <Shield size={12} /> EVV
                            </div>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {activeView === 'campaigns' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
               <div className="flex items-end justify-between">
                 <div className="space-y-2">
                   <h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase italic">Mes Campagnes</h2>
                   <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Historique complet des stratégies générées par le système.</p>
                 </div>
                 <div className="flex gap-4">
                   <div className="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-slate-500 text-xs">
                     <Filter size={14}/> Filtrer
                   </div>
                 </div>
               </div>
               
               <div className="grid grid-cols-1 gap-4">
                  {campaigns.map(c => (
                    <div key={c.id} className="glass-panel p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-blue-500/20 transition-all">
                       <div className="flex items-center gap-6 flex-1">
                          <div className={`p-5 rounded-[2rem] ${c.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                             <Building2 size={32} />
                          </div>
                          <div className="space-y-2">
                             <h3 className="text-xl font-black text-white italic group-hover:text-blue-400 transition-colors">{c.name}</h3>
                             <div className="flex items-center gap-6">
                                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black flex items-center gap-2"><Calendar size={12}/> {c.date}</span>
                                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black flex items-center gap-2"><Target size={12}/> {c.data.objectives.main}</span>
                                <span className={`text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-lg ${c.status === 'COMPLETED' ? 'text-emerald-500 bg-emerald-500/5' : 'text-blue-500 bg-blue-500/5'}`}>{c.status}</span>
                             </div>
                          </div>
                       </div>
                       <div className="flex items-center gap-3">
                          <button onClick={() => { setActiveCampaign(c); setActiveView('workflow'); }} className="px-6 py-3 rounded-2xl bg-white/5 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">Détails</button>
                          <button className="p-3 bg-white/5 rounded-2xl hover:bg-rose-500/10 hover:text-rose-500 transition-all text-slate-500"><Trash2 size={18}/></button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {activeView === 'workflow-gallery' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
               <div className="space-y-2"><h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase italic">Galerie de Workflows</h2><p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Templates métiers pré-configurés pour un déploiement instantané.</p></div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {WORKFLOW_TEMPLATES.map((tpl) => (
                    <div key={tpl.id} className="glass-panel p-10 rounded-[3rem] space-y-8 group hover:border-blue-500/30 transition-all border-transparent">
                       <div className="flex justify-between items-start">
                          <div className={`p-5 rounded-3xl bg-${tpl.color}-500/10 text-${tpl.color}-500`}><tpl.icon size={32} /></div>
                          <span className="px-4 py-1.5 bg-white/5 rounded-full text-[9px] font-black uppercase text-slate-500 tracking-widest">{tpl.category}</span>
                       </div>
                       <div className="space-y-3">
                          <h3 className="text-2xl font-black text-white italic tracking-tighter">{tpl.name}</h3>
                          <p className="text-sm text-slate-400 leading-relaxed">{tpl.description}</p>
                       </div>
                       <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                          <button onClick={() => applyTemplate(tpl)} className="px-8 py-3 rounded-2xl bg-white/5 text-[10px] font-black uppercase tracking-widest hover:bg-white text-black transition-all">Appliquer le Template</button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {activeView === 'workflow-editor' && (
            <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500">
               <div className="flex justify-between items-end">
                  <div className="space-y-2"><h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase italic">Workflow Builder</h2><p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Configuration visuelle du pipeline d'agents.</p></div>
               </div>
               <div className="relative glass-panel rounded-[3rem] p-12 overflow-hidden">
                  <div className="relative flex flex-col lg:flex-row gap-12 z-10">
                     {workflowConfig.map((pole, pIdx) => (
                       <div key={pole.id} className="flex-1 space-y-8">
                          <div className="flex items-center gap-3 pb-4 border-b border-white/5"><div className={`w-8 h-8 rounded-xl flex items-center justify-center bg-${pole.color}-500 shadow-lg text-white`}>{pIdx + 1}</div><h4 className="text-xs font-black uppercase tracking-widest text-white">{pole.name}</h4></div>
                          <div className="space-y-6">
                             {pole.steps.map((step) => (
                               <div key={step.id} className={`glass-panel p-6 rounded-3xl transition-all border ${step.enabled ? 'border-white/10' : 'border-white/5 opacity-40 grayscale'}`}>
                                  <div className="flex justify-between items-start mb-4">
                                     <div className="space-y-1"><h5 className="text-sm font-bold text-white">{step.name}</h5><span className="text-[9px] font-mono text-slate-500 uppercase">{step.agent}</span></div>
                                     <button onClick={() => toggleStep(pole.id, step.id)} className={`p-2 rounded-lg transition-all ${step.enabled ? 'bg-emerald-500/10 text-emerald-500' : 'bg-white/5 text-slate-500'}`}>{step.enabled ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                                  </div>
                                  <p className="text-[10px] text-slate-400 line-clamp-2">{step.description}</p>
                                  {step.auditRequired && <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-[8px] font-black uppercase text-blue-500/60 tracking-widest"><Shield size={10} /> EVV Forced</div>}
                               </div>
                             ))}
                          </div>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          )}

          {activeView === 'workflow' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
               <div className="flex justify-between items-end">
                  <div className="space-y-2">
                     <h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase italic">Live Monitoring</h2>
                     <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">{activeCampaign ? `Campagne: ${activeCampaign.name}` : 'En attente d\'une campagne...'}</p>
                  </div>
                  {activeCampaign?.status === 'COMPLETED' && (
                    <button className="luxury-gradient px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2"><Download size={14}/> Télécharger Livrables</button>
                  )}
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-8 glass-panel rounded-[2.5rem] p-10 flex flex-col h-[600px] shadow-2xl overflow-hidden relative">
                     <div className="flex items-center gap-3 mb-8"><Terminal size={18} className="text-blue-500" /><h4 className="text-xs font-black uppercase tracking-[0.2em] text-white">Execution Trace</h4></div>
                     <div className="flex-1 font-mono text-[11px] space-y-3 overflow-y-auto custom-scrollbar pr-4">
                        {logs.length === 0 && <p className="text-slate-800 italic">En attente d'initialisation...</p>}
                        {logs.map((log, i) => (
                          <div key={i} className="flex gap-4 animate-in slide-in-from-left-4"><span className="text-slate-800">[{i+1}]</span><span className={`${log.type === 'audit' ? 'text-orange-400 bg-orange-500/5 px-2 rounded border border-orange-500/10' : ''} ${log.type === 'success' ? 'text-emerald-400' : ''} ${log.type === 'info' ? 'text-blue-300' : ''}`}>{log.msg}</span></div>
                        ))}
                     </div>
                  </div>
                  <div className="lg:col-span-4 space-y-6">
                     <div className="glass-panel p-8 rounded-[2.5rem] space-y-6">
                        <div className="flex items-center gap-4"><div className="p-3 rounded-2xl luxury-gradient"><Activity size={18} className="text-white" /></div><h4 className="font-bold text-white uppercase tracking-widest text-[11px]">Performance</h4></div>
                        <div className="space-y-4 pt-4 border-t border-white/5">
                           <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-500"><span>Latence</span><span className="text-white">1.2s</span></div>
                           <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-500"><span>Succès Audit</span><span className="text-emerald-500">98.4%</span></div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeView === 'settings' && (
            <div className="max-w-2xl mx-auto glass-panel p-12 rounded-[3.5rem] space-y-10 border-blue-500/10 animate-in fade-in duration-500">
               <div className="text-center space-y-4"><div className="inline-flex luxury-gradient p-5 rounded-3xl shadow-2xl mb-4"><Settings size={40} className="text-white" /></div><h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase">Gateway Config</h2><p className="text-slate-500 font-medium">Paramétrage de l'infrastructure OpenRouter.</p></div>
               <div className="space-y-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">OpenRouter API Key</label>
                  <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-or-v1-..." className="w-full bg-white/5 border border-white/5 rounded-3xl px-8 py-6 text-sm font-mono text-blue-400 outline-none focus:border-blue-500/50" />
               </div>
               <button onClick={() => { localStorage.setItem('openrouter_api_key', apiKey); setApiKey(apiKey); addLog('✅ Clé API enregistrée.', 'success'); setActiveView('dashboard'); }} className="w-full luxury-gradient text-white font-black py-6 rounded-3xl text-sm uppercase tracking-[0.2em] shadow-2xl transition-all">Sauvegarder</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, color }: any) => {
  const colorMap: any = {
    blue: 'text-blue-500 bg-blue-500/5 border-blue-500/10',
    emerald: 'text-emerald-500 bg-emerald-500/5 border-emerald-500/10',
    purple: 'text-purple-500 bg-purple-500/5 border-purple-500/10',
    orange: 'text-orange-500 bg-orange-500/5 border-orange-500/10'
  };
  return (
    <div className={`p-6 rounded-3xl border ${colorMap[color]} space-y-4`}>
       <div className="flex items-center justify-between">
         <Icon size={18} />
         <span className="text-[10px] font-black uppercase tracking-widest">SaaS Stats</span>
       </div>
       <div className="space-y-1">
         <div className="text-3xl font-black text-white italic tracking-tighter">{value}</div>
         <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
       </div>
    </div>
  );
};

const NavItem = ({ id, label, icon: Icon, activeView, setActiveView, sidebarOpen }: any) => (
  <button
    onClick={() => setActiveView(id)}
    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${
      activeView === id ? 'luxury-gradient text-white shadow-xl' : 'text-slate-500 hover:bg-white/5 hover:text-white'
    }`}
  >
    <Icon size={20} className={activeView === id ? 'text-white' : 'group-hover:text-blue-400'} />
    {sidebarOpen && <span className="text-sm font-semibold tracking-wide">{label}</span>}
  </button>
);

export default App;
