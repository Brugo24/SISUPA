'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { UploadCloud, X, Crop } from 'lucide-react';
import ModalCortarImagem, { type CropConfig } from './editImageModal';
import { comprimirImagem, COMPRESSAO_FOTO } from '../lib/comprimirImagem';

interface Props {
  name: string;
  multiple?: boolean;
  defaultImage?: string | null;
  defaultImages?: string[];
  // Imagem única: tamanho do recorte (padrão: banner 1280x480) e texto da área de envio
  crop?: CropConfig;
  textoArea?: string;
}

// Ids das imagens novas na lista (só precisam ser únicos nesta página)
let contadorDeIds = 0;
function novoId() {
  contadorDeIds += 1;
  return `nova-${contadorDeIds}`;
}

interface ImageItem {
  id: string;
  file?: File;
  url: string;
}

export default function ImageDropzone({ name, multiple = false, defaultImage, defaultImages, crop, textoArea }: Props) {
  // Imagens já salvas (ao editar) entram na lista sem `file`
  const [images, setImages] = useState<ImageItem[]>(() => {
    const iniciais = defaultImages ?? (defaultImage ? [defaultImage] : []);
    return iniciais.map((url, i) => ({ id: `existente-${i}`, url }));
  });
  const [isDragging, setIsDragging] = useState(false);
  const [tempImageForCrop, setTempImageForCrop] = useState<string | null>(null);
  const [otimizando, setOtimizando] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const atualizarInputNativo = (novasImagens: ImageItem[]) => {
    if (!fileInputRef.current) return;
    const dt = new DataTransfer();
    novasImagens.forEach((item) => {
      if (item.file) dt.items.add(item.file);
    });
    fileInputRef.current.files = dt.files;
  };

  const processarSelecao = async (files: FileList | File[]) => {
    const imagens = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imagens.length === 0) return;

    if (!multiple) {
      // Abre o modal de corte se for imagem única (banner)
      const objectUrl = URL.createObjectURL(imagens[0]);
      setTempImageForCrop(objectUrl);
    } else {
      // Adiciona direto todas as fotos selecionadas, já reduzidas (lado maior de 1600 px)
      setOtimizando(true);
      const comprimidas = await Promise.all(imagens.map((file) => comprimirImagem(file, COMPRESSAO_FOTO)));
      setOtimizando(false);
      const novos: ImageItem[] = comprimidas.map((file) => ({
        id: novoId(),
        file,
        url: URL.createObjectURL(file),
      }));
      const listaAtualizada = [...images, ...novos];
      setImages(listaAtualizada);
      atualizarInputNativo(listaAtualizada);
    }
  };

  const adicionarImagemCortada = (file: File, url: string) => {
    const novoItem: ImageItem = {
      id: novoId(),
      file,
      url,
    };

    const listaAtualizada = multiple ? [...images, novoItem] : [novoItem];
    setImages(listaAtualizada);
    atualizarInputNativo(listaAtualizada);
    setTempImageForCrop(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processarSelecao(e.target.files);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processarSelecao(e.dataTransfer.files);
    }
  };

  const removerImagem = (id: string) => {
    const listaFiltrada = images.filter((img) => img.id !== id);
    setImages(listaFiltrada);
    atualizarInputNativo(listaFiltrada);
  };

  return (
    <div className="w-full space-y-3">
      {/* Modal de Recorte Interativo */}
      {tempImageForCrop && (
        <ModalCortarImagem
          imageSrc={tempImageForCrop}
          onCropComplete={(croppedFile, croppedUrl) => adicionarImagemCortada(croppedFile, croppedUrl)}
          onCancel={() => setTempImageForCrop(null)}
          crop={crop}
        />
      )}

      {/* Imagens existentes que o usuário manteve (o servidor junta com os arquivos novos) */}
      <input
        type="hidden"
        name={`${name}__existentes`}
        value={JSON.stringify(images.filter((img) => !img.file).map((img) => img.url))}
      />

      <input
        ref={fileInputRef}
        type="file"
        name={name}
        multiple={multiple}
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {(!multiple && images.length === 1) ? null : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition p-4 text-center ${
            isDragging
              ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/60 scale-[0.99]'
              : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 hover:bg-gray-50/50 dark:hover:bg-gray-800/50'
          }`}
        >
          <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-full mb-1.5">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            {otimizando ? 'Otimizando imagens...' : textoArea ?? (multiple ? 'Arraste e solte fotos aqui' : 'Arraste a imagem para o banner')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            ou <span className="text-blue-600 dark:text-blue-400 underline font-medium">clique para buscar</span>
          </p>
        </div>
      )}

      {/* Exibição da Imagem Selecionada/Cortada */}
      {images.length > 0 && (
        <div className={multiple ? "flex flex-wrap gap-3 pt-1" : "w-full"}>
          {images.map((img) => (
            <div
              key={img.id}
              className={`relative rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm bg-gray-100 dark:bg-gray-800 overflow-hidden ${
                multiple ? 'h-20 w-20' : 'h-40 w-full'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:/data:) antes do envio */}
              <img
                src={img.url}
                alt="Pré-visualização da imagem enviada"
                className="h-full w-full object-cover"
              />

              {/* Botão de reajustar corte */}
              {!multiple && img.url && (
                <button
                  type="button"
                  onClick={() => setTempImageForCrop(img.url)}
                  className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm hover:bg-black/80 transition"
                >
                  <Crop className="h-3.5 w-3.5" /> Reajustar Corte
                </button>
              )}

              {/* Botão X Vermelho de Remoção */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removerImagem(img.id);
                }}
                className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md hover:bg-red-700 hover:scale-110 active:scale-95 transition"
                title="Remover imagem"
              >
                <X className="h-4 w-4 stroke-[3]" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}