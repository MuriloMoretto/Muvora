/**
 * Ponte entre telas: o Painel pede "abrir o formulário de nova tarefa" (ou aplicar um filtro)
 * e a tela de destino executa o pedido assim que fica em foco.
 */
export type QuickAction = 'new-task' | 'new-date' | 'overdue';

let pending: QuickAction | null = null;

export const quickAction = {
  set(action: QuickAction) {
    pending = action;
  },
  /** Devolve o pedido (se houver) e o limpa. */
  take(...accepted: QuickAction[]): QuickAction | null {
    if (pending && accepted.includes(pending)) {
      const p = pending;
      pending = null;
      return p;
    }
    return null;
  },
};
