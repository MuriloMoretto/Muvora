/** Estado da animação de abertura: telas que dependem dela (como o pedido do nome) esperam o fim. */
let done = false;
const listeners = new Set<() => void>();

export const splashStore = {
  isDone: () => done,
  finish() {
    done = true;
    listeners.forEach((l) => l());
    listeners.clear();
  },
  /** Executa `cb` quando a animação terminar (na hora, se já terminou). */
  whenDone(cb: () => void): () => void {
    if (done) {
      cb();
      return () => {};
    }
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};
