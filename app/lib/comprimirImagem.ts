// Redimensiona e comprime imagens no navegador antes do envio.
// Hoje as imagens são gravadas como data URL no banco, então cada byte economizado
// aqui sai do banco e de todas as páginas que mostram a imagem.
// Só roda no cliente (usa canvas).

export type OpcoesCompressao = {
  ladoMaximo: number; // maior lado da imagem final, em px
  qualidade?: number; // 0 a 1
};

// Fotos de publicações: lado maior com 1600 px
export const COMPRESSAO_FOTO: OpcoesCompressao = { ladoMaximo: 1600, qualidade: 0.8 };
export const QUALIDADE_PADRAO = 0.8;

// Tenta WebP; navegadores que não codificam WebP devolvem PNG, aí usamos JPEG
export async function canvasParaArquivo(canvas: HTMLCanvasElement, nome: string, qualidade = QUALIDADE_PADRAO): Promise<File> {
  const gerar = (tipo: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, tipo, qualidade));

  let blob = await gerar('image/webp');
  if (!blob || blob.type !== 'image/webp') blob = await gerar('image/jpeg');
  if (!blob) throw new Error('Não foi possível processar a imagem.');

  const extensao = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const base = nome.replace(/\.[^.]+$/, '') || 'imagem';
  return new File([blob], `${base}.${extensao}`, { type: blob.type });
}

function carregar(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Imagem inválida.'));
    };
    img.src = url;
  });
}

// Devolve uma versão menor da imagem. Mantém o original quando não dá para
// comprimir sem perder algo (GIF animado, SVG) ou quando ele já é menor.
export async function comprimirImagem(file: File, { ladoMaximo, qualidade = QUALIDADE_PADRAO }: OpcoesCompressao): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file;

  try {
    const img = await carregar(file);
    const escala = Math.min(1, ladoMaximo / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const comprimida = await canvasParaArquivo(canvas, file.name, qualidade);
    return comprimida.size < file.size ? comprimida : file;
  } catch {
    // Se o navegador não conseguir ler a imagem, envia como está (o servidor valida tipo e tamanho)
    return file;
  }
}
