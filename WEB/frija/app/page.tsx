
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface LoginResponse {
  status?: string;
  data?: {
    token: string;
    token_type: string;
    expires_at: string | null;
    persistent: boolean;
    min_remaining_minutes: number;
  };
  error?: string;
}

export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const entrarEnDemo = () => {
    // Indicar que estamos utilizando datos de demostración.
    sessionStorage.setItem("demo_mode", "true");

    // No guardamos un token falso.
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("token_expires_at");

    router.push("/Inicio");
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      if (!API_URL) {
        throw new Error("No se encontró la dirección de la API.");
      }

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Username: email,
          Password: password,
          Persistent: false,
        }),
      });

      const result: LoginResponse = await response.json();

      // Si el servidor tiene un error, permitimos entrar en demo.
      if (response.status >= 500) {
        entrarEnDemo();
        return;
      }

      // Si las credenciales son incorrectas, no permitimos el acceso.
      if (!response.ok || !result.data?.token) {
        throw new Error(
          result.error || "Correo o contraseña incorrectos."
        );
      }

      // Login real.
      sessionStorage.setItem("token", result.data.token);
      sessionStorage.setItem("demo_mode", "false");

      sessionStorage.setItem(
        "token_expires_at",
        result.data.expires_at ?? ""
      );

      router.push("/Inicio");

    } catch (error) {
      console.error("Error al iniciar sesión:", error);

      // Si no se puede conectar con el backend,
      // permitimos entrar en modo demostración.
      if (
        error instanceof TypeError ||
        (error instanceof Error &&
          error.message.includes("dirección de la API"))
      ) {
        entrarEnDemo();
        return;
      }

      setMessage(
        error instanceof Error
          ? error.message
          : "No fue posible iniciar sesión."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative isolate -mt-24 flex min-h-screen flex-1 flex-col items-center justify-center overflow-hidden px-4 pb-8 pt-24">

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[url('/Images/bg_login.jpg')] bg-cover bg-center"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-black/40"
      />

      <style>{`
        @keyframes login-card-in {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .login-card-in {
          animation: login-card-in 0.5s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .login-card-in { animation: none; }
        }
      `}</style>

      <div className="login-card-in w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.07] px-8 py-10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:px-10">

        <div className="flex flex-col items-center">

          <div className="mb-10 flex flex-col items-center">
            <img
              src="/Images/login_logo.png"
              alt="Logo FRIJA"
              className="h-auto w-56 max-w-full"
            />
          </div>

          <form
            className="w-full flex flex-col gap-5"
            onSubmit={handleLogin}
          >

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="email"
                className="text-xs text-gray-300 font-medium"
              >
                Correo electrónico
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@frija.com"
                required
                className="bg-[#fcfbf9] text-gray-800 text-sm rounded-full px-4 py-3 outline-none focus:ring-2 focus:ring-[#d9a441]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="text-xs text-gray-300 font-medium"
              >
                Contraseña
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                required
                className="bg-[#fcfbf9] text-gray-800 text-sm rounded-full px-4 py-3 outline-none focus:ring-2 focus:ring-[#d9a441]"
              />
            </div>

            {message && (
              <p className="text-sm text-red-400 text-center">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-3 border border-white/15 bg-black text-white enabled:hover:border-[#d9a441] enabled:hover:bg-[#d9a441] enabled:hover:text-neutral-900 disabled:opacity-50 font-medium py-3 rounded-full transition-all shadow-md text-sm cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? "Verificando..." : "Iniciar sesión"}
            </button>

          </form>

          <div className="mt-10">
            <a
              href="#"
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>

        </div>
      </div>
    </div>
  );
}
