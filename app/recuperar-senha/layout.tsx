import type { Metadata } from "next";

// A página de recuperação é um componente de cliente, então o título fica aqui
export const metadata: Metadata = {
    title: "Recuperar senha",
};

export default function RecuperarSenhaLayout({ children }: { children: React.ReactNode }) {
    return children;
}
