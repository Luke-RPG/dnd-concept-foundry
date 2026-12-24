/** Acha fichas do mundo por chave estável (refData.key) ou, por compatibilidade, por id (ADR-054). */
type Found = { id: string; name: string; system: { category: string; grants?: string; refData?: { key?: string } } };
export function findFeature(token: string): Found | undefined {
  return game.items.find(i => i.system.refData?.key === token) ?? game.items.find(i => i.id === token);
}
export const featureIdByKey = (key: string): string | undefined => game.items.find(i => i.system.refData?.key === key)?.id;
