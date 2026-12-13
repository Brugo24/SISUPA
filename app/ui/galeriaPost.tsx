import Image from "next/image";
import ModalDeImagens from "./modalImagens";
import { useState } from "react";

export default function GaleriaPost({postImgs, titulo} : {postImgs : string[], titulo: string}){
    const qtd = postImgs.length;
    const descricao = `Imagem da publicação "${titulo}"`;
    const altDe = (i: number) => qtd > 1 ? `${descricao} (${i + 1} de ${qtd})` : descricao;
    const [modalImage, setModalImage] = useState<number|null>();

    function gerarGrid(){
        if(qtd == 1){
            return (
                <button className="block w-full hover:cursor-pointer" onClick={() => abrirModal(0)}>
                    <Image 
                    className="w-full h-56 sm:h-80 rounded-2xl object-cover"
                    src={postImgs[0]}
                    alt={altDe(0)}
                    width={100}
                    height={100}
                    unoptimized
                    />
                </button>
            )
        }
        if(qtd == 2){
            return(
                <div className="grid grid-cols-2 overflow-hidden rounded-2xl gap-0.5 border border-gray-200 dark:border-gray-800 h-56 sm:h-80">
                    <button className="relative w-full h-full hover:cursor-pointer"onClick={() => abrirModal(0)}>
                        <Image 
                        className="object-cover"
                        src={postImgs[0]}
                        alt={altDe(0)}
                        fill
                        unoptimized
                        />
                    </button>
                    <button className="relative w-full h-full hover:cursor-pointer" onClick={() => abrirModal(1)}>
                        <Image 
                        className="object-cover"
                        src={postImgs[1]}
                        alt={altDe(1)}
                        fill
                        unoptimized
                        />
                    </button>
                </div>
            )
        }
        if(qtd == 3){
            return (
                <div className="grid grid-cols-2 grid-rows-2 overflow-hidden rounded-2xl gap-0.5 border border-gray-200 dark:border-gray-800 h-56 sm:h-80">
                    <button className="row-span-2 h-full w-full relative hover:cursor-pointer" onClick={() => abrirModal(0)}>
                        <Image
                        className="object-cover"
                        src={postImgs[0]}
                        alt={altDe(0)}
                        unoptimized
                        fill
                        />
                    </button>
                    <button className="w-full h-full relative hover:cursor-pointer" onClick={() => abrirModal(1)}>
                        <Image
                        className="object-cover"
                        src={postImgs[1]}
                        alt={altDe(1)}
                        unoptimized
                        fill
                        />
                    </button>
                    <button className="w-full h-full relative hover:cursor-pointer" onClick={() => abrirModal(2)}>
                        <Image
                        className="object-cover"
                        src={postImgs[2]}
                        alt={altDe(2)}
                        unoptimized
                        fill
                        />
                    </button>
                </div>
            )
        }
        if(qtd >= 4){
            return(
                <div className="grid grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 h-56 sm:h-80">
                    {postImgs.slice(0, 4).map((img, index) => 
                        (
                            <button className="relative h-full w-full hover:cursor-pointer" key={index} onClick={() => abrirModal(index)}>
                                <Image
                                className="object-cover"
                                key={index}
                                src={img}
                                alt={altDe(index)}
                                fill
                                unoptimized
                                />
                                {index == 3 && qtd > 4 && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-2xl font-bold text-white hover:cursor-pointer">
                                        +{qtd - 4}
                                    </div>
                                )}
                            </button>

                        )
                    )}
                </div>
            )
        }
    }
    
    function abrirModal(index : number){
        setModalImage(index);
    }

    return(
        <div>
            {gerarGrid()}
            {modalImage != null && (
                <ModalDeImagens descricao={descricao} 
                modalImage={modalImage}
                setModalImage = {setModalImage}
                postImgs = {postImgs}
                />
            )}
        </div>
    )
}