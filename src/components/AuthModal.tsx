import React, { useState } from 'react';
import { X, Shield, Wrench, BookOpen, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { Logo } from './Logo.tsx';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, signInWithGoogle, user, isStaff, staffProfile, navigate, logout } = useApp();
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setErrorMsg(null);
    try {
      const signed = await signInWithGoogle();
      if (!signed) {
        setErrorMsg('No se completó el inicio de sesión. Verifica que las ventanas emergentes estén permitidas.');
      }
    } catch {
      setErrorMsg('Ocurrió un error al autenticar con Google. Inténtalo de nuevo.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Acceso KB Taller Creativo"
    >
      <div className="bg-white rounded-3xl border border-[#E9EAEC] shadow-2xl max-w-md w-full overflow-hidden relative">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-[#171717] hover:bg-[#F7F4EE] cursor-pointer"
          aria-label="Cerrar ventana"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="p-6 sm:p-7 bg-[#171717] text-white">
          <Logo size={30} showWordmark={true} variant="light" />
          <h2 className="text-xl font-bold mt-4 tracking-tight">
            {user ? 'Tu espacio en KB Taller Creativo' : 'Acceso a KB Taller Creativo'}
          </h2>
          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
            Autenticación segura con Google sin contraseñas predeterminadas ni credenciales expuestas.
          </p>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 space-y-5">
          {!user ? (
            <>
              <div className="space-y-2.5 text-xs text-neutral-600">
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F4EE] border border-[#E9EAEC]">
                  <CheckCircle2 className="w-4 h-4 text-[#28D6BF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#171717]">Clientes & Comunidad</p>
                    <p className="text-[11px] text-neutral-600">
                      Publica tu valoración real en KB Experiences, consulta tus guías adquiridas y revisa tus solicitudes.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F4EE] border border-[#E9EAEC]">
                  <Lock className="w-4 h-4 text-[#171717] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#171717]">Equipo KB (Acceso Privado)</p>
                    <p className="text-[11px] text-neutral-600">
                      Acceso con permisos diferenciados para Karly Peña, Yorman Pinto y María de los Ángeles Ruiz mediante correos autorizados.
                    </p>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="w-full py-3 px-4 rounded-xl bg-[#171717] hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.94 0 3.51.68 4.75 1.81l3.48-3.48C18.14 1.38 15.35 0 12 0 7.31 0 3.25 2.69 1.27 6.61l4.06 3.15C6.29 6.95 8.91 5.04 12 5.04z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.72 2.89c2.18-2.01 3.7-4.96 3.7-8.71z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.33 14.24c-.24-.71-.37-1.46-.37-2.24s.13-1.53.37-2.24L1.27 6.61C.46 8.23 0 10.06 0 12s.46 3.77 1.27 5.39l4.06-3.15z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.72-2.89c-1.08.72-2.45 1.16-4.21 1.16-3.09 0-5.71-1.91-6.67-4.62l-4.06 3.15C3.25 21.31 7.31 24 12 24z"
                  />
                </svg>
                <span>{signingIn ? 'Verificando con Google...' : 'Continuar con Google'}</span>
              </button>

              <p className="text-[11px] text-neutral-500 text-center leading-relaxed">
                Nunca mostramos tu correo electrónico públicamente. Iniciar sesión con Google confirma tu identidad; las reseñas de clientes se verifican por separado.
              </p>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F7F4EE] border border-[#E9EAEC]">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Perfil'}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#171717] text-[#28D6BF] flex items-center justify-center font-bold">
                    {(user.displayName || 'U').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#171717] truncate">
                    {staffProfile?.name || user.displayName}
                  </p>
                  <p className="text-xs text-neutral-500 truncate">{user.email}</p>
                  <p className="text-[11px] font-semibold text-[#20BEA8] mt-0.5">
                    {isStaff ? `Equipo KB · ${staffProfile?.role}` : 'Identidad confirmada (Cliente)'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {isStaff && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalOpen(false);
                        navigate('/admin');
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#28D6BF] hover:bg-[#20BEA8] text-[#171717] font-bold text-xs flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        <span>Entrar a KB Control Center</span>
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalOpen(false);
                        navigate('/panel-tecnico');
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#171717] hover:bg-black text-white font-bold text-xs flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-[#28D6BF]" />
                        <span>Abrir Panel Técnico KB Soporte</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#28D6BF]" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setAuthModalOpen(false);
                    navigate('/guias-interactivas?tab=library');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F7F4EE] border border-[#E9EAEC] text-[#171717] font-semibold text-xs flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#8064C4]" />
                    <span>Mi Biblioteca Digital</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-neutral-400" />
                </button>
              </div>

              <div className="pt-2 border-t border-[#E9EAEC] flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setAuthModalOpen(false);
                  }}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
