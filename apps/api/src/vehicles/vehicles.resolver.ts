/**
 * Autor(es): Marcus Antonio Martinho Silva <marcus.antonio.martinho.silva@gmail.com>, Claude Code
 * Data Criação: 2026-11-25
 * Data Atualização: 2026-11-30
 * Descrição: Resolver GraphQL de veículos. Expõe a query pública `vehicles`, somente de
 *   leitura, que traz apenas os veículos disponíveis, opcionalmente filtrados por categoria,
 *   cada um já com a sua categoria (relation do Prisma, sem N+1).
 */
import { Args, ID, Query, Resolver } from '@nestjs/graphql';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Vehicle } from './vehicle.model';

@Resolver(() => Vehicle)
export class VehiclesResolver {
  /**
   * @param prisma - Serviço de acesso ao banco.
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista os veículos disponíveis com a categoria populada, filtrando no banco. A diária é
   * convertida de `Decimal` (banco) para `number` (GraphQL `Float`).
   *
   * @param categoryId - Id da categoria desejada. Omitido, `null` ou vazio não filtra por
   *   categoria (repassar `null` ao Prisma buscaria os veículos sem categoria).
   * @returns Os veículos ordenados por marca e modelo; lista vazia se nenhum atender ao filtro,
   *   inclusive quando a categoria não existe.
   * @throws {Error} Se a consulta ao banco falhar.
   */
  @Query(() => [Vehicle], {
    description:
      'Veículos disponíveis da frota, opcionalmente filtrados por categoria, ordenados por marca e modelo',
  })
  async vehicles(
    @Args('categoryId', {
      type: () => ID,
      nullable: true,
      description: 'Id da categoria; omitido, retorna os veículos disponíveis de todas',
    })
    categoryId?: string | null,
  ): Promise<Vehicle[]> {
    const where: Prisma.VehicleWhereInput = {
      available: true,
      ...(categoryId ? { categoryId } : {}),
    };

    const vehicles = await this.prisma.vehicle.findMany({
      where,
      include: { category: true },
      orderBy: [{ brand: 'asc' }, { model: 'asc' }],
    });

    return vehicles.map((vehicle) => ({ ...vehicle, dailyRate: vehicle.dailyRate.toNumber() }));
  }
}
