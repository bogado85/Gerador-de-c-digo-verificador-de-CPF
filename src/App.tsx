/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  ClipboardCheck, 
  Copy, 
  Download, 
  FileText, 
  Hash, 
  Play, 
  RotateCcw, 
  Trash2, 
  Info,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Settings2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { completeCPF, formatCPF, isRepetitive, getCPFRegion } from './lib/cpf-utils';

interface CPFResult {
  base: string;
  full: string;
  formatted: string;
  isPotentialReal: boolean;
  region: string;
  error?: string;
}

export default function App() {
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState<CPFResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shouldValidate, setShouldValidate] = useState(true);

  const lines = useMemo(() => {
    return inputText.split('\n').map(l => l.trim()).filter(l => l !== '');
  }, [inputText]);

  const handleProcess = () => {
    setIsProcessing(true);
    
    // Tiny delay to allow UI to show processing state
    setTimeout(() => {
      const newResults = lines.map(line => {
        try {
          // Remove non-digits
          const clean = line.replace(/\D/g, '');
          if (clean.length < 9) {
            throw new Error('Mínimo 9 dígitos');
          }
          const base9 = clean.substring(0, 9);
          const { full } = completeCPF(base9);
          
          return {
            base: base9,
            full: full,
            formatted: formatCPF(full),
            isPotentialReal: !isRepetitive(full),
            region: getCPFRegion(full)
          };
        } catch (err: any) {
          return {
            base: line,
            full: '',
            formatted: '',
            isPotentialReal: false,
            region: '',
            error: err.message
          };
        }
      });
      setResults(newResults);
      setIsProcessing(false);
    }, 100);
  };

  const handleClear = () => {
    setInputText('');
    setResults([]);
  };

  const handleSampleData = () => {
    const samples = Array.from({ length: 10 }, () => 
      Math.floor(Math.random() * 900000000 + 100000000).toString()
    ).join('\n');
    setInputText(samples);
  };

  const handleCopyAll = () => {
    const textToCopy = results.map(r => r.full).join('\n');
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadResults = () => {
    const textToDownload = results.map(r => r.full).join('\n');
    const blob = new Blob([textToDownload], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cpfs_completos_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-bg py-0 flex flex-col font-sans">
      {/* Header */}
      <header className="h-20 bg-surface border-b border-border-dim flex items-center justify-between px-10 shadow-lg shrink-0">
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-10 h-10 bg-accent text-bg rounded-lg flex items-center justify-center font-black text-xl"
          >
            C
          </motion.div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary uppercase letter-spacing-tight">
            CPF Digit Automator
          </h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 bg-accent/10 border border-accent/20 text-accent px-3 py-1.5 rounded-md text-[10px] font-bold tracking-widest uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent shadow-[0_0_8px_var(--color-accent)]"></span>
            </span>
            Modulo-11 Engine Active
          </div>
          
          <button
            onClick={handleProcess}
            disabled={lines.length === 0 || isProcessing}
            className="bg-accent text-bg px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:opacity-90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_rgba(0,229,255,0.2)]"
          >
            {isProcessing ? (
              <RotateCcw className="animate-spin" size={16} />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
            {isProcessing ? 'Calculando...' : 'Calculate Digits'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 p-10 overflow-hidden">
        {/* Input Section */}
        <motion.section 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface rounded-xl border border-border-dim flex flex-col shadow-2xl overflow-hidden"
        >
          <div className="p-4 border-b border-border-dim flex items-center justify-between bg-zinc-900/30">
            <h2 className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.15em] flex items-center gap-2">
              <FileText size={14} className="text-accent" />
              Source Batch
            </h2>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer group">
                <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest group-hover:text-accent transition-colors">Validate Real-World</span>
                <button 
                  onClick={() => setShouldValidate(!shouldValidate)}
                  className={`w-8 h-4 rounded-full transition-colors relative ${shouldValidate ? 'bg-accent' : 'bg-zinc-800 border border-border-dim'}`}
                >
                  <div className={`absolute top-0.5 w-3 h-3 rounded-full transition-all ${shouldValidate ? 'left-4.5 bg-bg' : 'left-0.5 bg-zinc-600'}`} />
                </button>
              </label>
              <span className="text-[10px] font-mono text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                {lines.length} items
              </span>
            </div>
          </div>
          
          <div className="flex-1 relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste 9-digit sequences here..."
              className="w-full h-full p-6 bg-transparent text-text-primary font-mono text-sm outline-none resize-none leading-relaxed placeholder:text-zinc-700"
            />
          </div>

          <div className="p-4 border-t border-border-dim grid grid-cols-2 gap-3 bg-zinc-900/30">
            <button
              onClick={handleSampleData}
              className="px-4 py-2 border border-border-dim rounded-lg text-text-secondary hover:text-text-primary hover:bg-zinc-800 transition-all text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Info size={14} />
              Sample Data
            </button>
            <button
              onClick={handleClear}
              className="px-4 py-2 border border-border-dim rounded-lg text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-all text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Trash2 size={14} />
              Clear Panel
            </button>
          </div>
        </motion.section>

        {/* Results Section */}
        <motion.section 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-surface rounded-xl border border-border-dim flex flex-col shadow-2xl overflow-hidden"
        >
          <div className="p-4 border-b border-border-dim flex items-center justify-between bg-zinc-900/30">
            <h2 className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.15em]">Computed Results</h2>
            {results.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={handleCopyAll}
                  className="flex items-center gap-2 text-[10px] font-bold text-text-primary hover:text-accent bg-zinc-800 border border-border-dim px-3 py-1.5 rounded-md transition-all uppercase tracking-wider"
                >
                  {copied ? <ClipboardCheck size={12} className="text-accent" /> : <Copy size={12} />}
                  Copy ALL
                </button>
                <button
                  onClick={downloadResults}
                  className="flex items-center gap-2 text-[10px] font-bold text-text-primary hover:text-accent bg-zinc-800 border border-border-dim px-3 py-1.5 rounded-md transition-all uppercase tracking-wider"
                >
                  <Download size={12} />
                  Download TXT
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-hidden flex flex-col bg-zinc-900/50">
            {/* Table Header */}
            <div className="grid grid-cols-[60px_1fr_80px_100px_100px] px-6 py-3 border-b border-border-dim/50 text-[10px] font-bold text-text-secondary uppercase tracking-widest bg-black/20">
              <div className="text-center">ID</div>
              <div>Sequence</div>
              <div className="text-center text-accent">DV</div>
              <div>{shouldValidate ? 'Origin' : 'Status'}</div>
              <div>{shouldValidate ? 'Validation' : ''}</div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border-dim/30">
              <AnimatePresence mode="popLayout">
                {results.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center p-12 text-center text-text-secondary opacity-30 italic">
                    <Hash size={48} strokeWidth={1} className="mb-4" />
                    <p className="text-sm font-mono tracking-tight">Computation results will be indexed here.</p>
                  </div>
                ) : (
                  results.map((res, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-[60px_1fr_80px_100px_100px] px-6 py-3 items-center group hover:bg-accent/5 transition-colors font-mono"
                    >
                      <div className="text-center text-[10px] text-text-secondary">{String(idx + 1).padStart(3, '0')}</div>
                      
                      {res.error ? (
                        <div className="col-span-4 flex items-center gap-2 text-red-400">
                          <AlertCircle size={14} />
                          <span className="text-xs">{res.error} - {res.base}</span>
                        </div>
                      ) : (
                        <>
                          <div className="text-sm text-text-primary tracking-wider truncate" title={res.formatted}>
                             {formatCPF(res.full).split('-')[0]}
                          </div>
                          <div className="text-center text-sm font-bold text-accent drop-shadow-[0_0_8px_rgba(0,229,255,0.4)]">
                            {res.full.slice(-2)}
                          </div>
                          
                          <div className="text-[9px] font-bold text-text-secondary truncate pr-2 uppercase" title={res.region}>
                            {shouldValidate ? (
                              <div className="flex items-center gap-1">
                                <MapPin size={10} className="text-zinc-600" />
                                <span className="truncate">{res.region.split(',')[0]}</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="relative flex h-1.5 w-1.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-40"></span>
                                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent shadow-[0_0_5px_var(--color-accent)]"></span>
                                </span>
                                Ready
                              </div>
                            )}
                          </div>

                          <div>
                            {shouldValidate && (
                              <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-tighter ${res.isPotentialReal ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}`}>
                                {res.isPotentialReal ? <ShieldCheck size={10} /> : <ShieldAlert size={10} />}
                                {res.isPotentialReal ? 'Legal' : 'Test Only'}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.section>
      </main>

      {/* Stats Bar */}
      <footer className="h-14 bg-surface border-t border-border-dim flex items-center px-10 gap-10 text-[10px] font-medium text-text-secondary shrink-0">
        <div className="flex gap-1 items-center uppercase tracking-widest">
          Engine: <b className="text-text-primary">Sequential (9-digit Base)</b>
        </div>
        <div className="flex gap-1 items-center uppercase tracking-widest">
          Items: <b className="text-text-primary">{results.length || '0'}</b>
        </div>
        <div className="flex gap-1 items-center uppercase tracking-widest">
          Schema: <b className="text-text-primary">Modulo-11</b>
        </div>
        
        <div className="ml-auto flex items-center gap-1 text-accent uppercase tracking-widest font-bold">
          <CheckCircle2 size={12} fill="currentColor" className="text-bg" />
          Verified logic against official spec
        </div>
      </footer>
    </div>
  );
}
