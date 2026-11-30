/**
 * Autor(es): Marcus Antonio Martinho Silva <marcus.antonio.martinho.silva@gmail.com>, Claude Code
 * Data Criação: 2026-11-30
 * Data Atualização: 2026-11-30
 * Descrição: Stories do organismo Footer (US11 / HRMX-11), a partir do Figma (node 88:1226):
 *   desktop, tablet e mobile (320px), e a versão sem redes sociais.
 */
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Footer } from './Footer';

const meta = {
  title: 'Organismos/Footer',
  component: Footer,
  parameters: { layout: 'fullscreen' },
  args: {
    socialLinks: [
      { network: 'whatsapp', href: 'https://wa.me/' },
      { network: 'instagram', href: 'https://www.instagram.com/' },
      { network: 'tiktok', href: 'https://www.tiktok.com/' },
    ],
  },
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Padrão (Figma "1920"): três colunas — logo e slogan, crédito e redes sociais. */
export const Desktop: Story = {};

/** Figma "768" (viewport `tablet`): crédito no topo; logo à esquerda e redes à direita. */
export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};

/** Figma "360" (viewport `mobile1`, 320px): tudo empilhado e centralizado. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};

/** `socialLinks: []`: a coluna "Siga nossas redes:" não é renderizada. */
export const SemRedes: Story = { args: { socialLinks: [] } };
