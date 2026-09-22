import React from 'react';
import EchoTestAlert from '../components/EchoTestAlert';
import BackButton from '../components/BackButton';

export function EchoTestPage() {
  return (
    <div className="relative animate-in fade-in duration-500 min-h-[calc(100vh-8rem)] flex flex-col space-y-6">
      <BackButton />
      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-amber-300">
            Teste do Eco
          </h1>
          <p className="text-text-muted">
            Diagnóstico Provável da Crença Limitante e alertas estratégicos.
          </p>
        </div>
      </header>
      
      <div className="max-w-4xl">
        <EchoTestAlert />
      </div>
    </div>
  );
}
