"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  USUARIO_CHANGE_EVENT,
  useTipoUsuarioAtual,
} from "@/features/usuario/hooks/useTipoUsuarioAtual";
import { usePerfilUsuarioAtual } from "@/features/usuario/hooks/usePerfilUsuarioAtual";
import { obterEmailUsuarioAtual } from "@/features/usuario/services/perfilUsuario.service";

const navegacaoBase = [
  { label: "Home", href: "/dashboard", icon: "home" },
  { label: "Pesquisar", href: "/pesquisa", icon: "search" },
  { label: "Notificações", href: "/notificacoes", icon: "bell" },
  { label: "Perfil", href: "/perfil", icon: "user" },
];

const navegacaoOrganizador = [
  { label: "Home", href: "/dashboard", icon: "home" },
  { label: "Pesquisar", href: "/pesquisa", icon: "search" },
  { label: "Minhas Competições", href: "/minhas-competicoes", icon: "trophy" },
  { label: "Nova Competição", href: "/competicoes/nova", icon: "plus" },
  { label: "Notificações", href: "/notificacoes", icon: "bell" },
  { label: "Perfil", href: "/perfil", icon: "user" },
];

const navegacaoLocador = [
  { label: "Home", href: "/dashboard", icon: "home" },
  { label: "Meus espaços", href: "/espacos", icon: "location" },
  { label: "Cadastrar espaço", href: "/espacos/novo", icon: "plus" },
  { label: "Notificações", href: "/notificacoes", icon: "bell" },
  { label: "Perfil", href: "/perfil", icon: "user" },
];

function Icon({ name }: { name: string }) {
  const size = 21;
  const icons: Record<string, ReactNode> = {
    home: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
      </svg>
    ),
    search: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="5.5" />
        <path d="M16 16 21 21" />
      </svg>
    ),
    bell: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
    ),
    user: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21a8 8 0 1 0-16 0" />
        <circle cx="12" cy="8" r="4" />
      </svg>
    ),
    plus: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
    trophy: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 4h8v2a4 4 0 0 1-8 0V4Z" />
        <path d="M8 5H5v1a4 4 0 0 0 4 4" />
        <path d="M16 5h3v1a4 4 0 0 1-4 4" />
        <path d="M12 10v7m-3 3h6m-5-3h4" />
      </svg>
    ),
    location: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
  };

  return icons[name] ?? null;
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { tipoUsuario } = useTipoUsuarioAtual();
  const { perfil, fotoPerfilUrl, erro: erroPerfil } = usePerfilUsuarioAtual();
  const [menuUsuarioAberto, setMenuUsuarioAberto] = useState(false);
  const [erroMenuUsuario, setErroMenuUsuario] = useState("");
  const [emailUsuario, setEmailUsuario] = useState("");
  const menuUsuarioRef = useRef<HTMLDivElement>(null);
  const botaoUsuarioRef = useRef<HTMLButtonElement>(null);
  const nomeUsuario =
    perfil?.dados.nomeSocial.trim() || perfil?.dados.nomeCompleto.trim() || "Usuário";
  const iniciais = nomeUsuario.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase() || "U";
  const cidadeUsuario = [perfil?.dados.cidade, perfil?.dados.estado]
    .filter((parte): parte is string => Boolean(parte))
    .join(", ") || "Endereço não informado";
  const navigation = tipoUsuario === "organizador"
    ? navegacaoOrganizador
    : tipoUsuario === "locador"
      ? navegacaoLocador
      : navegacaoBase;

  useEffect(() => {
    try {
      setEmailUsuario(obterEmailUsuarioAtual());
    } catch {
      setEmailUsuario("");
    }
  }, [perfil]);

  useEffect(() => {
    if (!menuUsuarioAberto) return;

    function fecharAoClicarFora(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        menuUsuarioRef.current &&
        !menuUsuarioRef.current.contains(event.target)
      ) {
        setMenuUsuarioAberto(false);
      }
    }

    function fecharComEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuUsuarioAberto(false);
        botaoUsuarioRef.current?.focus();
      }
    }

    window.addEventListener("pointerdown", fecharAoClicarFora);
    window.addEventListener("keydown", fecharComEscape);
    return () => {
      window.removeEventListener("pointerdown", fecharAoClicarFora);
      window.removeEventListener("keydown", fecharComEscape);
    };
  }, [menuUsuarioAberto]);

  function alternarMenuUsuario() {
    setErroMenuUsuario("");
    setMenuUsuarioAberto((aberto) => !aberto);
  }

  function sairDaConta() {
    setErroMenuUsuario("");
    try {
      window.localStorage.removeItem("sportmatch-user");
      window.localStorage.removeItem("sportmatch-token");
      window.localStorage.removeItem("sportmatch-profile");
      window.dispatchEvent(new Event(USUARIO_CHANGE_EVENT));
      setMenuUsuarioAberto(false);
      router.replace("/login");
    } catch (error: unknown) {
      setErroMenuUsuario(
        error instanceof Error ? error.message : "Não foi possível sair da conta.",
      );
    }
  }

  if (pathname === "/" || pathname === "/cadastro" || pathname === "/login") {
    return null;
  }

  return (
    <aside className="shrink-0 border-b border-[#e2e8f0] bg-white px-4 py-3 md:sticky md:top-0 md:flex md:h-screen md:w-[260px] md:min-w-[240px] md:max-w-[280px] md:flex-col md:border-b-0 md:border-r md:px-3 md:py-4">
      <div className="flex items-center justify-between gap-4 md:block">
        <Link href="/dashboard" aria-label="SportMatch - página inicial" className="inline-flex min-h-11 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]">
          <Image
            src="/Logo%20Container.svg"
            alt="SportMatch"
            width={160}
            height={56}
            priority
            className="h-11 w-auto md:h-11 md:max-w-[150px]"
          />
        </Link>

        <nav aria-label="Menu principal" className="flex gap-1 overflow-x-auto md:mt-4 md:flex-col md:gap-1.5">
          {navigation.map(({ label, href, icon }) => {
            const isActive = pathname === href
              || (href === "/dashboard" && pathname.startsWith("/dashboard"))
              || (href === "/pesquisa" && pathname.startsWith("/pesquisa"))
              || (href === "/competicoes/nova" && pathname.startsWith("/competicoes/nova"))
              || (href === "/espacos" && pathname === "/espacos")
              || (href === "/espacos/novo" && pathname.startsWith("/espacos/novo"));

            return (
              <Link
                key={label}
                href={href}
                className={[
                  "flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] md:w-full",
                  isActive
                    ? "bg-[#fff7f2] text-[#9a3412]"
                    : "text-[#0b2f4f] hover:bg-[#f1f5f9]",
                ].join(" ")}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={isActive ? "text-[#c2410c]" : "text-[#0b2f4f]"}>
                  <Icon name={icon} />
                </span>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div ref={menuUsuarioRef} className="relative mt-5 hidden md:block">
        <button
          ref={botaoUsuarioRef}
          type="button"
          aria-expanded={menuUsuarioAberto}
          aria-haspopup="dialog"
          aria-controls="menu-conta-usuario"
          onClick={alternarMenuUsuario}
          className="flex min-h-11 w-full items-center gap-2 rounded-lg p-1 text-left hover:bg-[#f1f5f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
        >
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#f97316] bg-[radial-gradient(circle_at_30%_30%,#f2d6b0,#8e5a2d)] text-xs font-semibold text-white">
            {fotoPerfilUrl ? (
              <Image
                src={fotoPerfilUrl}
                alt=""
                fill
                sizes="48px"
                unoptimized
                className="object-cover"
              />
            ) : (
              iniciais
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-[#0b2f4f]">
              {nomeUsuario}
            </span>
            <span className="block truncate text-xs text-[#475569]">
              {cidadeUsuario}
            </span>
            {emailUsuario ? (
              <span className="block truncate text-xs text-[#64748b]" title={emailUsuario}>
                {emailUsuario}
              </span>
            ) : null}
          </span>
        </button>

        {menuUsuarioAberto ? (
          <div
            id="menu-conta-usuario"
            role="dialog"
            aria-label="Conta do usuário"
            className="absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border border-[#d7e0e8] bg-white p-4 shadow-lg"
          >
            <p className="truncate text-sm font-bold text-[#0b2f4f]">{nomeUsuario}</p>
            <p className="mt-1 truncate text-xs text-[#64748b]">{cidadeUsuario}</p>
            {emailUsuario ? (
              <p className="mt-1 truncate text-xs text-[#64748b]" title={emailUsuario}>
                {emailUsuario}
              </p>
            ) : null}
            {erroPerfil || erroMenuUsuario ? (
              <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                {erroPerfil || erroMenuUsuario}
              </p>
            ) : null}
            <div className="my-3 border-t border-[#e2e8f0]" />
            <button
              type="button"
              onClick={sairDaConta}
              className="flex min-h-10 w-full items-center rounded-lg px-2 text-sm font-semibold text-[#0b2f4f] hover:bg-[#fff7f2] hover:text-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
            >
              Sair
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
