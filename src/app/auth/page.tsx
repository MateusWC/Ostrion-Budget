"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OstrionIcon from "@/components/OstrionIcon";
import { supabase } from "@/lib/supabase";
import { trackEvent } from "@/lib/meta-pixel";

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

    // Detectar fluxo de recuperacao de senha
    useEffect(() => {
      const hash = window.location.hash;
      if (hash && hash.includes("type=recovery")) {
        setRecoveryMode(true);
        // Limpar hash da URL sem recarregar
        window.history.replaceState(null, "", window.location.pathname);
      }
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "login") {
        setIsLogin(true);
      }
    }, []);

  const clearFields = () => {
    setFormData({ name: "", email: "", password: "", confirmPassword: "" });
    setNewPassword("");
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError("");
    setSuccess("");
  };

  const handleForgotPassword = async () => {
    const email = forgotEmail || formData.email;
    if (!email) {
      setError("Digite seu email para recuperar a senha.");
      return;
    }
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) throw error;
      setForgotEmail("");
      setSuccess(`Enviamos um link de recuperacao para ${email}. Verifique sua caixa de entrada.`);
    } catch (err: any) {
      setError(err.message || "Erro ao enviar email de recuperacao.");
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError("A senha deve ter no minimo 6 caracteres.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      clearFields();
      setRecoveryMode(false);
      setSuccess("Senha redefinida com sucesso! Agora voce pode entrar.");
      setIsLogin(true);
    } catch (err: any) {
      setError(err.message || "Erro ao redefinir senha.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) throw error;

        window.location.href = "/dashboard";
      } else {
        // Cadastro
        if (formData.password !== formData.confirmPassword) {
          setError("As senhas nao coincidem");
          setLoading(false);
          return;
        }

        if (formData.password.length < 6) {
          setError("A senha deve ter no minimo 6 caracteres");
          setLoading(false);
          return;
        }

        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: { full_name: formData.name },
          },
        });

        if (authError) throw authError;

        // Supabase retorna user com identities vazio quando o email JA EXISTE
        // (comportamento anti-enumeracao). Detectamos isso aqui.
        if (authData.user && authData.user.identities && authData.user.identities.length === 0) {
          setError("Este email ja esta cadastrado. Faca login ou use outro email.");
          setLoading(false);
          return;
        }

        // Criar empresa via API server-side (bypass RLS)
        let companyWarning = "";
        if (authData.user) {
          try {
            const res = await fetch("/api/auth/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                full_name: formData.name,
              }),
            });
            const companyData = await res.json();
            if (!res.ok || companyData.error) {
              companyWarning = companyData.error || "Nao foi possivel configurar sua empresa automaticamente.";
            }
          } catch {
            companyWarning = "Nao foi possivel configurar sua empresa automaticamente. Entre em contato com o suporte se o problema persistir.";
          }
        }

        clearFields();
        setSuccess(
          companyWarning
            ? `Conta criada! Verifique seu email para confirmar o cadastro. Aviso: ${companyWarning}`
            : "Conta criada! Verifique seu email para confirmar o cadastro."
        );

        trackEvent("CompleteRegistration", { content_name: formData.name, email: formData.email });
      }
    } catch (err: any) {
      // Traduzir erros comuns para português
      let errorMessage = "Ocorreu um erro. Tente novamente.";
      
      if (err.message) {
        // Erros de email duplicado
        if (err.message.includes("duplicate key") || err.message.includes("profiles_pkey")) {
          errorMessage = "Este email já está cadastrado. Faça login ou use outro email.";
        }
        // Erros de autenticação
        else if (err.message.includes("Invalid login credentials")) {
          errorMessage = "Email ou senha incorretos.";
        }
        else if (err.message.includes("Email not confirmed")) {
          errorMessage = "Por favor, confirme seu email antes de fazer login.";
        }
        else if (err.message.includes("User already registered")) {
          errorMessage = "Este email já está cadastrado.";
        }
        // Erros de senha
        else if (err.message.includes("Password should be at least")) {
          errorMessage = "A senha deve ter no mínimo 6 caracteres.";
        }
        else if (err.message.includes("Signup requires a valid password")) {
          errorMessage = "Por favor, insira uma senha válida.";
        }
        // Erros de formato de email
        else if (err.message.includes("Unable to validate email address") || err.message.includes("invalid email")) {
          errorMessage = "Email inválido. Verifique o formato.";
        }
        // Erro de limite de tentativas
        else if (err.message.includes("Email rate limit exceeded")) {
          errorMessage = "Muitas tentativas. Aguarde alguns minutos.";
        }
        // Caso não seja um erro conhecido, manter a mensagem original apenas em dev
        else if (process.env.NODE_ENV === 'development') {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "Erro ao fazer login com Google");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo e Título */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center justify-center mb-4">
            <OstrionIcon className="w-20 h-20" />
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isLogin ? "Bem-vindo de volta!" : "Crie sua conta"}
          </h1>
          <p className="text-gray-600">
            {isLogin 
              ? "Entre para acessar sua conta" 
              : "Comece grátis por 14 dias, sem cartão de crédito"}
          </p>
        </div>

        {/* Card de Autenticação */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Mensagem de erro */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Mensagem de sucesso */}
          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
              <svg className="w-8 h-8 text-green-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-green-700 font-medium">{success}</p>
            </div>
          )}

          {/* Modo Recuperacao de Senha */}
          {recoveryMode && !success ? (
            <form onSubmit={handleRecoverySubmit} className="space-y-5">
              <div className="text-center mb-2">
                <h2 className="text-lg font-bold text-gray-800">Redefinir Senha</h2>
                <p className="text-sm text-gray-500 mt-1">Digite sua nova senha abaixo</p>
              </div>
              <div>
                <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                  Nova Senha
                </label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                  placeholder="Minimo 6 caracteres"
                  required
                  minLength={6}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
              >
                {loading ? "Salvando..." : "Salvar nova senha"}
              </button>
            </form>
          ) : (
            <>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nome (apenas no cadastro) */}
            {!isLogin && (
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                  Nome Completo
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                  placeholder="Seu nome completo"
                  required={!isLogin}
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                placeholder="seu@email.com"
                required
              />
            </div>

            {/* Senha */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Senha
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            {/* Confirmar Senha (apenas no cadastro) */}
            {!isLogin && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirmar Senha
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                  placeholder="••••••••"
                  required={!isLogin}
                  minLength={6}
                />
              </div>
            )}

            {/* Esqueceu a senha (apenas no login) */}
            {isLogin && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Esqueceu a senha?
                </button>
              </div>
            )}

            {/* Botão de Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Carregando..." : (isLogin ? "Entrar" : "Criar conta grátis")}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">ou</span>
            </div>
          </div>

          {/* Login com Google */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 border-2 border-gray-200 rounded-lg font-semibold text-gray-700 hover:border-gray-300 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continuar com Google
          </button>

          {/* Toggle entre Login e Cadastro */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {isLogin ? "Não tem uma conta?" : "Já tem uma conta?"}{" "}
              <button
                type="button"
                onClick={toggleMode}
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                {isLogin ? "Criar conta" : "Entrar"}
              </button>
            </p>
          </div>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Ao se cadastrar, voce concorda com nossos{" "}
          <Link href="/termos" className="text-blue-600 hover:underline">
            Termos de Servico
          </Link>{" "}
          e{" "}
          <Link href="/privacidade" className="text-blue-600 hover:underline">
            Politica de Privacidade
          </Link>
        </p>
      </div>
    </div>
  );
}
