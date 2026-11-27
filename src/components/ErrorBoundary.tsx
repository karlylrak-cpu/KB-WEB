import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ha ocurrido un error inesperado en la interfaz.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('KB ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F4EE] text-[#171717] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-[2rem] border border-black/10 p-8 text-center shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold mb-2">Algo salió mal en esta vista</h2>
            <p className="text-xs text-neutral-600 mb-6 leading-relaxed">
              Hemos protegido la sesión para evitar pérdidas de datos. Puedes recargar la vista o volver a la página principal de KB Taller Creativo.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Volver al inicio
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
