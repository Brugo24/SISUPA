'use server'

import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { prisma } from "./prisma";
import { revalidatePath } from "next/cache";
import bcryptjs from "bcryptjs";
import { headers } from "next/headers";
import { z } from "zod";
import { createRegisterToken, verifyRegisterToken } from "./token";
import { sendSetPasswordEmail } from "./mail";

// ---------------------------------------------------------------------------
// Autenticação
// ---------------------------------------------------------------------------

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6),
});

// Só aceita caminhos internos para evitar open redirect (ex.: ?callbackUrl=https://site-malicioso)
function safeRedirect(value: FormDataEntryValue | null) {
  const path = typeof value === 'string' ? value : '';
  return path.startsWith('/') && !path.startsWith('//') ? path : '/inicial';
}

export async function authenticate(prevState : string | undefined, formData : FormData) {
    const parsed = loginSchema.safeParse({
      email: formData.get('email'),
      password: formData.get('password'),
    });

    if (!parsed.success) {
      return 'E-mail ou senha inválidos.';
    }

    try{
        await signIn('credentials', {
          ...parsed.data,
          redirectTo: safeRedirect(formData.get('redirectTo')),
        });
    }catch(error){
        if(error instanceof AuthError){
            switch(error.type){
                case 'CredentialsSignin':
                    return 'E-mail ou senha incorretos.';
                default:
                    return 'Algo deu errado. Tente novamente.';
            }
        }
        // O redirect de sucesso do signIn é lançado como erro e precisa ser repassado
        throw error;
    }
}

export type RegisterState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  email?: string;
};

async function getBaseUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

// Passo 1 do cadastro: usuário informa apenas o e-mail e recebe um link por e-mail
export async function requestRegisterAction(
  prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = z.string().trim().toLowerCase().email().safeParse(formData.get('email'));
  if (!parsed.success) {
    return { status: 'error', message: 'Por favor, insira um e-mail válido.' };
  }
  const email = parsed.data;

  try {
    const existingUser = await prisma.usuario.findUnique({ where: { email } });
    if (existingUser) {
      return { status: 'error', message: 'Este e-mail já está cadastrado. Faça o login.' };
    }

    const token = createRegisterToken(email);
    const link = `${await getBaseUrl()}/register/definir-senha?token=${encodeURIComponent(token)}`;
    await sendSetPasswordEmail(email, link);

    return { status: 'success', email };
  } catch (error) {
    console.error('Erro ao enviar e-mail de cadastro:', error);
    return { status: 'error', message: 'Ocorreu um erro ao enviar o e-mail. Tente novamente.' };
  }
}

export type SetPasswordState = {
  message?: string;
};

const setPasswordSchema = z
  .object({
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
  });

// Passo 2 do cadastro: a partir do link do e-mail, o usuário define a senha
export async function setPasswordAction(
  prevState: SetPasswordState,
  formData: FormData,
): Promise<SetPasswordState> {
  const email = verifyRegisterToken(formData.get('token') as string | null);
  if (!email) {
    return { message: 'Link inválido ou expirado. Solicite um novo cadastro.' };
  }

  const parsed = setPasswordSchema.safeParse({
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? 'Senha inválida.' };
  }

  try {
    const existingUser = await prisma.usuario.findUnique({ where: { email } });
    if (existingUser) {
      return { message: 'Este e-mail já possui senha cadastrada. Faça o login.' };
    }

    await prisma.usuario.create({
      data: {
        email,
        senha: await bcryptjs.hash(parsed.data.password, 10),
        nome: email.split('@')[0],
      },
    });
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    return { message: 'Ocorreu um erro ao criar a conta. Tente novamente.' };
  }

  // Conta criada: já entra no sistema
  await signIn('credentials', {
    email,
    password: parsed.data.password,
    redirectTo: '/inicial',
  });
  return {};
}

export async function editarPostAction(formData: FormData) {
  const id = formData.get("id") as string;
  const titulo = formData.get("titulo") as string;
  const corpo = formData.get("corpo") as string;
  const status = formData.get("status") as string;
  const imagens = formData.get("imagens") as string | null;

  await prisma.post.update({
    where: { id },
    data: {
      titulo,
      corpo,
      status,
      ...(imagens ? { imagens } : {}),
    },
  });

  revalidatePath("/dashboard");
}

export async function criarPostAction(formData: FormData) {
const titulo = formData.get("titulo") as string;
  const corpo = formData.get("corpo") as string;
  const projetoId = formData.get("projetoId") as string; //ALTERAR: FAZER BUSCAR POR MEMBRO
  const status = (formData.get("status") as string) || "PUBLICADO";
  const imagens = formData.get("imagens") as string | null;

  if (!titulo || !corpo || !projetoId) {
    throw new Error("Título, corpo e projetoId são campos obrigatórios.");
  }

  await prisma.post.create({
    data: {
      titulo,
      corpo,
      projetoId,
      status,
      ...(imagens ? { imagens } : {}),
    },
  });

  revalidatePath("/dashboard");
}

// 2. Editar Processo Seletivo (Campos: titulo, descricao, inscricao, dataLimite)
export async function editarProcessoSeletivoAction(formData: FormData) {
  const id = formData.get("id") as string;
  const titulo = formData.get("titulo") as string;
  const descricao = formData.get("descricao") as string;
  const inscricao = formData.get("inscricao") as string;
  const dataLimiteRaw = formData.get("dataLimite") as string;

  await prisma.processoSeletivo.update({
    where: { id },
    data: {
      titulo,
      descricao,
      inscricao,
      dataLimite: new Date(dataLimiteRaw),
    },
  });

  revalidatePath("/dashboard");
}

export async function criarProcessoSeletivoAction(formData: FormData) {
  const titulo = formData.get("titulo") as string;
  const descricao = formData.get("descricao") as string;
  const inscricao = formData.get("inscricao") as string;
  const dataLimiteRaw = formData.get("dataLimite") as string; // Formato: 'YYYY-MM-DD'
  const projetoId = formData.get("projetoId") as string;

  // Validação dos campos obrigatórios
  if (!titulo || !descricao || !inscricao || !dataLimiteRaw || !projetoId) {
    throw new Error("Preencha todos os campos obrigatórios do processo seletivo.");
  }

  await prisma.processoSeletivo.create({
    data: {
      titulo,
      descricao,
      inscricao,
      dataLimite: new Date(dataLimiteRaw),
      projetoId,
    },
  });

  revalidatePath("/dashboard");
}

// 3. Editar Evento (Campos: nome, descricao, local, data, horario, banner)
export async function editarEventoAction(formData: FormData) {
  const id = formData.get("id") as string;
  const nome = formData.get("nome") as string;
  const descricao = formData.get("descricao") as string;
  const local = formData.get("local") as string;
  const dataRaw = formData.get("data") as string; // 'YYYY-MM-DD'
  const horarioRaw = formData.get("horario") as string; // 'HH:mm'
  const banner = formData.get("banner") as string | null;

  // Converte data e hora para objetos Date válidos do PostgreSQL
  const dataObj = new Date(dataRaw);
  const horarioObj = new Date(`${dataRaw}T${horarioRaw}:00`);

  await prisma.evento.update({
    where: { id },
    data: {
      nome,
      descricao,
      local,
      data: dataObj,
      horario: horarioObj,
      ...(banner ? { banner } : {}),
    },
  });

  revalidatePath("/dashboard");
}

export async function criarEventoAction(formData: FormData) {
  const nome = formData.get("nome") as string;
  const descricao = formData.get("descricao") as string;
  const local = formData.get("local") as string;
  const dataRaw = formData.get("data") as string; // Formato: 'YYYY-MM-DD'
  const horarioRaw = formData.get("horario") as string; // Formato: 'HH:mm'
  const banner = formData.get("banner") as string | null;
  const projetoId = formData.get("projetoId") as string;

  // Validação dos campos obrigatórios
  if (!nome || !descricao || !local || !dataRaw || !horarioRaw || !projetoId) {
    throw new Error("Preencha todos os campos obrigatórios do evento.");
  }

  // Converte as strings do form em objetos Date para o PostgreSQL
  const dataObj = new Date(dataRaw);
  const horarioObj = new Date(`${dataRaw}T${horarioRaw}:00`);

  await prisma.evento.create({
    data: {
      nome,
      descricao,
      local,
      data: dataObj,
      horario: horarioObj,
      projetoId,
      ...(banner ? { banner } : {}),
    },
  });

  revalidatePath("/dashboard");
}