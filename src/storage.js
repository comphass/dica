/*
 * Persistência local: localStorage e só, sem rede. A única saída de dados do
 * app é o botão de compartilhar do resultado, disparado pela pessoa.
 * Toda leitura e escrita é tolerante a falha porque localStorage lança
 * exceção em modo privado, com cota cheia ou com JSON corrompido, e perder
 * o progresso é ruim, mas derrubar a aplicação inteira é pior.
 */
export const PROGRESS_KEY = 'dica.progresso.v1';
export const HISTORY_KEY = 'dica.historico.v1';

export function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    return false;
  }
}

export function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    /* nada a fazer: já não estava lá ou o storage está indisponível */
  }
}
