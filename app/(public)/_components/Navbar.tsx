
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/themeToggle";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { UserDropdown } from "./UserDropdown";

const navigationItems = [
  {
    name: "Início",
    href: "/",
  },
  {
    name: "Explorar Cursos",
    href: "/courses",
  },
];

export function Navbar() {
  const { data: session, isPending } = authClient.useSession();

  const router = useRouter();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin =
    session?.user?.role === "admin" ||
    session?.user?.role === "superadmin";
  const isVideoCreator = session?.user?.videoCreator === true;

  const links = [
    ...navigationItems,
    ...(!isPending && session
      ? [{ name: "Meus Cursos", href: "/student" }]
      : []),
    ...(!isPending && isVideoCreator
      ? [{ name: "Área do Criador", href: "/admin/courses" }]
      : []),
    ...(!isPending && isAdmin
      ? [{ name: "Painel Administrativo", href: "/admin" }]
      : []),
  ];

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();

    router.push(
      query
        ? `/courses?q=${encodeURIComponent(query)}`
        : "/courses"
    );

    setSearch("");
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex min-h-16 items-center gap-4">

          {/* Logo */}
          <Link
            href="/"
            className="shrink-0 font-bold"
            onClick={() => setMenuOpen(false)}
          >
            ColaboraEdu
          </Link>

          {/* Menu desktop */}
          <nav className="hidden shrink-0 items-center gap-4 lg:flex">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-sm font-medium transition-colors hover:text-primary"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Pesquisa desktop */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="hidden min-w-0 flex-1 md:block"
          >
            <div className="relative mx-auto max-w-md">
              <button
                type="submit"
                aria-label="Pesquisar cursos"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
              >
                <Search className="size-4" />
              </button>

              <input
                type="search"
                aria-label="Pesquisar cursos ou autores"
                placeholder="Pesquisar cursos ou autores..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className="h-10 w-full rounded-full border bg-background pl-10 pr-4 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </form>

          {/* Tema e perfil */}
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <ThemeToggle />

            {isPending ? null : session ? (
              <UserDropdown
                email={session.user.email}
                image={
                  session.user.image ??
                  `https://avatar.vercel.sh/${session.user.email}`
                }
                name={
                  session.user.name &&
                  session.user.name.length > 0
                    ? session.user.name
                    : session.user.email.split("@")[0]
                }
              />
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonVariants({
                    variant: "secondary",
                    size: "sm",
                  })}
                >
                  Entrar
                </Link>

                <Link
                  href="/login"
                  className={buttonVariants({
                    size: "sm",
                    className: "hidden sm:inline-flex",
                  })}
                >
                  Começar
                </Link>
              </>
            )}

            {/* Botão do menu responsivo */}
            <button
              type="button"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex size-9 items-center justify-center rounded-md border transition-colors hover:bg-accent lg:hidden"
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>
        </div>

        {/* Pesquisa mobile */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="pb-3 md:hidden"
        >
          <div className="relative">
            <button
              type="submit"
              aria-label="Pesquisar cursos"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
            >
              <Search className="size-4" />
            </button>

            <input
              type="search"
              aria-label="Pesquisar cursos ou autores"
              placeholder="Pesquisar cursos ou autores..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="h-10 w-full rounded-full border bg-background pl-10 pr-4 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </form>

        {/* Menu responsivo */}
        {menuOpen && (
          <nav className="space-y-1 border-t py-3 xl:hidden">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-3 text-sm font-medium transition-colors hover:bg-accent hover:text-primary"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
