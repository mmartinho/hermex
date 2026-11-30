/**
 * Autor(es): Marcus Antonio Martinho Silva <marcus.antonio.martinho.silva@gmail.com>, Claude Code
 * Data Criação: 2026-11-30
 * Data Atualização: 2026-11-30
 * Descrição: Organismo Footer (US11 / HRMX-11). Rodapé da aplicação conforme o componente
 *   "Rodapé" do Figma (node 88:1226): fundo `secondary-dark`, logo invertido com o slogan,
 *   crédito da Alura e os links das redes sociais (recebidos por prop, sem URLs fixas).
 *
 *   É puramente presentacional (Server Component, sem fetch). Responsivo em três faixas, como no
 *   Figma: desktop (≥1024px) em três colunas; tablet (768px) com o crédito no topo e logo/redes
 *   lado a lado; mobile (<768px) com tudo empilhado e centralizado.
 */
import { Heading, Logo, Text } from '@/components/atoms';
import { SocialLinks, type SocialLink } from '@/components/molecules';
import { cn } from '@/lib/cn';

export interface FooterProps {
  /**
   * Redes sociais exibidas em "Siga nossas redes:", na ordem desejada. Com a lista vazia, a
   * coluna inteira (título e ícones) não é renderizada.
   */
  socialLinks: SocialLink[];
  /** Classes extras aplicadas ao `<footer>`. */
  className?: string;
}

/**
 * Rodapé da aplicação.
 *
 * Deve ser usado fora de `<main>`, `<article>` e `<section>` para ser exposto como o landmark
 * `contentinfo` (WCAG 1.3.1).
 *
 * @param props - Links das redes sociais e classes extras.
 * @returns Elemento `<footer>` com logo, slogan, crédito e redes sociais.
 */
export function Footer({ socialLinks, className }: FooterProps) {
  return (
    // WCAG 1.4.3 / F24: fundo e cor do texto definidos juntos (branco sobre #23384d ≈ 12:1).
    <footer
      className={cn('w-full bg-secondary-dark px-4 py-8 text-neutral-white md:px-15', className)}
    >
      {/* Figma 1920: conteúdo com 1480px. Mobile com px-4 (e não 60px) para caber em 320px (WCAG 1.4.10). */}
      <div className="mx-auto flex max-w-370 flex-col items-center gap-8 md:flex-row md:flex-wrap md:justify-between lg:flex-nowrap lg:items-start">
        <div className="flex flex-col items-center gap-6 md:items-start">
          <Logo variant="inverse" />
          <Text>O carro ideal para sua ocasião</Text>
        </div>

        {/* No tablet/mobile o crédito sobe visualmente para o topo; a ordem de foco não muda. */}
        <Text className="order-first w-full md:text-center lg:order-none lg:w-auto">
          Desenvolvido por Alura. Projeto fictício sem fins comerciais.
        </Text>

        {socialLinks.length > 0 && (
          <div className="flex flex-col items-center gap-4 md:items-start">
            <Heading as="h2" size="xs">
              Siga nossas redes:
            </Heading>
            <SocialLinks links={socialLinks} />
          </div>
        )}
      </div>
    </footer>
  );
}
