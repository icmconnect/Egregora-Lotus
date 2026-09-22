import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, X, Share, PlusSquare, ArrowRight, Smartphone, Compass, MoreVertical } from 'lucide-react';

interface InstallPWAProps {
  forceShow?: boolean;
  onCloseForce?: () => void;
}

export function InstallPWA({ forceShow = false, onCloseForce }: InstallPWAProps) {
  const [isInstallable, setIsInstallable] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'ios' | 'android'>('ios');

  useEffect(() => {
    // 1. Check if already running in standalone PWA mode
    const checkStandalone = 
      window.matchMedia('(display-mode: standalone)').matches || 
      (navigator as any).standalone === true;
    
    setIsStandalone(checkStandalone);

    // 2. Detect iOS system
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isAppleDevice);
    setActiveTab(isAppleDevice ? 'ios' : 'android');

    // 3. Determine if installable via web standard (Android, Chrome, Edge, desktop)
    const checkDeferredPrompt = () => {
      if (window.deferredPrompt) {
        setIsInstallable(true);
        return true;
      }
      return false;
    };

    checkDeferredPrompt();

    // Listen for custom event or native browser event
    const handleInstallable = () => {
      setIsInstallable(true);
    };

    window.addEventListener('pwa-installable', handleInstallable);
    window.addEventListener('beforeinstallprompt', handleInstallable);

    // 4. Decide whether to show the prompt automatically
    const wasDismissed = localStorage.getItem('pwa-prompt-dismissed') === 'true';
    
    if (!checkStandalone) {
      if (forceShow) {
        if (isAppleDevice) {
          setShowInstructionsModal(true);
        } else if (window.deferredPrompt) {
          handleAndroidInstall();
        } else {
          setShowInstructionsModal(true);
        }
      } else if (!wasDismissed) {
        const timer = setTimeout(() => {
          setShowPrompt(true);
        }, 2500);
        return () => clearTimeout(timer);
      }
    }

    return () => {
      window.removeEventListener('pwa-installable', handleInstallable);
      window.removeEventListener('beforeinstallprompt', handleInstallable);
    };
  }, [forceShow]);

  const handleAndroidInstall = async () => {
    const promptEvent = window.deferredPrompt;
    if (!promptEvent) {
      // Fallback directly to step-by-step modal for Android / Chrome
      setActiveTab('android');
      setShowPrompt(false);
      setShowInstructionsModal(true);
      return;
    }
    try {
      // Show native browser prompt
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      console.log(`PWA installation outcome: ${outcome}`);
      window.deferredPrompt = null;
      setIsInstallable(false);
      setShowPrompt(false);
      if (onCloseForce) onCloseForce();
    } catch (e) {
      console.error("Native install prompt failed, opening guide modal:", e);
      setActiveTab('android');
      setShowPrompt(false);
      setShowInstructionsModal(true);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa-prompt-dismissed', 'true');
    setShowPrompt(false);
    if (onCloseForce) onCloseForce();
  };

  const openGuide = (platform?: 'ios' | 'android') => {
    if (platform) setActiveTab(platform);
    setShowPrompt(false);
    setShowInstructionsModal(true);
  };

  // If already installed and not forced, do not render
  if (isStandalone && !forceShow) return null;

  return (
    <>
      {/* Bottom Floating PWA Banner Prompt (Automatic / Dismissible) */}
      <AnimatePresence>
        {showPrompt && !showInstructionsModal && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 bg-quantum-card border border-quantum-border p-5 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.6)] z-50 overflow-hidden"
          >
            {/* Soft background glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-neon-cyan/10 rounded-full blur-xl pointer-events-none" />

            <div className="flex items-start gap-3.5 relative z-10">
              <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-tr from-violet-purple to-neon-cyan flex items-center justify-center shadow-[0_4px_12px_rgba(0,242,254,0.3)]">
                <Download className="w-5 h-5 text-white animate-bounce" />
              </div>

              <div className="flex-1 text-left">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-display text-white">Instalar Egrégora Lotus</h3>
                  <button 
                    onClick={handleDismiss}
                    className="p-1 text-white/40 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                    title="Mais Tarde"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <p className="text-xs text-text-muted mt-1 leading-relaxed">
                  Adicione o app à tela inicial do seu celular. Funciona 100% offline e com acesso instantâneo!
                </p>

                <div className="flex items-center gap-2 mt-4">
                  <button
                    onClick={handleDismiss}
                    className="flex-1 py-2 text-xs font-semibold text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-all border border-white/5 cursor-pointer"
                  >
                    Mais Tarde
                  </button>
                  
                  {isIOS ? (
                    <button
                      onClick={() => openGuide('ios')}
                      className="flex-1 py-2 text-xs font-semibold bg-gradient-to-r from-violet-purple to-neon-cyan text-white rounded-lg hover:brightness-110 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      Como Instalar
                    </button>
                  ) : (
                    <button
                      onClick={handleAndroidInstall}
                      className="flex-1 py-2 text-xs font-semibold bg-gradient-to-r from-violet-purple to-neon-cyan text-white rounded-lg hover:brightness-110 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Instalar Agora
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step-by-Step Installation Modal Sheet */}
      <AnimatePresence>
        {showInstructionsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowInstructionsModal(false);
              if (onCloseForce) onCloseForce();
            }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-quantum-card border border-quantum-border max-w-sm w-full rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative text-center cursor-default"
            >
              <button
                onClick={() => {
                  setShowInstructionsModal(false);
                  if (onCloseForce) onCloseForce();
                }}
                className="absolute top-4 right-4 p-1.5 text-white/40 hover:text-white hover:bg-white/5 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-12 h-12 mx-auto rounded-full bg-neon-cyan/10 flex items-center justify-center mb-4">
                <Smartphone className="w-6 h-6 text-neon-cyan" />
              </div>

              <h3 className="text-xl font-display font-bold text-white mb-2">Instalar Aplicativo PWA</h3>
              <p className="text-xs text-text-muted mb-4 leading-relaxed">
                Adicione o <strong>Egrégora Lotus</strong> à tela inicial para ter acesso rápido e offline:
              </p>

              {/* Platform Selector Tabs */}
              <div className="flex bg-white/5 p-1 rounded-xl mb-5 border border-white/10">
                <button
                  onClick={() => setActiveTab('ios')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'ios'
                      ? 'bg-gradient-to-r from-violet-purple to-neon-cyan text-white shadow'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  iPhone / iOS
                </button>
                <button
                  onClick={() => setActiveTab('android')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'android'
                      ? 'bg-gradient-to-r from-violet-purple to-neon-cyan text-white shadow'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  Android / Chrome
                </button>
              </div>

              {/* iOS Step-by-Step */}
              {activeTab === 'ios' && (
                <div className="space-y-3.5 text-left mb-6">
                  <div className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-2xl">
                    <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                      1
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="font-semibold text-white">Toque em Compartilhar</p>
                      <p className="text-text-muted/80 mt-0.5 flex items-center gap-1 flex-wrap">
                        No Safari, toque no ícone <Share className="w-3.5 h-3.5 inline text-neon-cyan bg-white/5 p-0.5 rounded" /> na barra inferior do navegador.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-2xl">
                    <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                      2
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="font-semibold text-white">Adicionar à Tela de Início</p>
                      <p className="text-text-muted/80 mt-0.5 flex items-center gap-1 flex-wrap">
                        Role a lista e toque em <strong className="text-[#00f2ff] font-medium flex items-center gap-1">Adicionar à Tela de Início <PlusSquare className="w-3.5 h-3.5 text-neon-cyan inline" /></strong>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-2xl">
                    <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                      3
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="font-semibold text-white">Confirme a Adição</p>
                      <p className="text-text-muted/80 mt-0.5">
                        Toque em <strong>"Adicionar"</strong> no canto superior direito.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Android / Chrome Step-by-Step */}
              {activeTab === 'android' && (
                <div className="space-y-3.5 text-left mb-6">
                  <div className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-2xl">
                    <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                      1
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="font-semibold text-white">Abra o Menu do Navegador</p>
                      <p className="text-text-muted/80 mt-0.5 flex items-center gap-1 flex-wrap">
                        Toque nos 3 pontinhos <MoreVertical className="w-3.5 h-3.5 inline text-neon-cyan bg-white/5 p-0.5 rounded" /> no canto superior do Chrome ou Edge.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-2xl">
                    <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                      2
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="font-semibold text-white">Selecione Instalar</p>
                      <p className="text-text-muted/80 mt-0.5">
                        Toque na opção <strong className="text-[#00f2ff]">"Instalar aplicativo"</strong> ou <strong>"Adicionar à Tela inicial"</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-2xl">
                    <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5">
                      3
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="font-semibold text-white">Confirme a Instalação</p>
                      <p className="text-text-muted/80 mt-0.5">
                        Toque em <strong>"Instalar"</strong> para concluir o processo no seu aparelho.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Browser warning check */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[10px] text-amber-200/90 text-left mb-6 leading-relaxed flex items-start gap-1.5">
                <Compass className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Nota:</strong> Para melhor experiência, abra este link diretamente no <strong>Safari (iOS)</strong> ou <strong>Chrome (Android)</strong>.
                </span>
              </div>

              <button
                onClick={() => {
                  setShowInstructionsModal(false);
                  if (onCloseForce) onCloseForce();
                }}
                className="w-full py-3 bg-gradient-to-r from-violet-purple to-neon-cyan text-white font-bold rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Entendi, obrigado!
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
