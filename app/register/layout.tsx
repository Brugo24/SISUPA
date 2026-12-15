import type { Metadata } from "next";

// A página de cadastro é um componente de cliente, então o título fica aqui
export const metadata: Metadata = {
    title: "Cadastro",
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
    return children;
}
