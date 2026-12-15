'use server'

import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import { prisma } from "./prisma";
import bcryptjs from "bcryptjs";
import { headers } from "next/headers";
import { z } from "zod";
import { createPasswordResetToken, createRegisterToken, verifyPasswordResetToken, verifyRegisterToken } from "./token";
import { sendAccountExistsEmail, sendPasswordResetEmail, sendSetPasswordEmail } from "./mail";
import { getBaseUrl } from "./base-url";

// ---------------------------------------------------------------------------
// Autenticação
// ---------------------------------------------------------------------------

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6),
});

// Só aceita caminhos internos para evitar open redirect (ex.: ?callbackUrl=https://site-malicioso)
async function safeRedirect(value: FormDataEntryValue | null) {
  const raw = typeof value === 'string' ? value : '';
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;

  // O NextAuth envia o callbackUrl como URL absoluta: aceita só se for do próprio site
  try {
    const url = new URL(raw);
    const host = (await headers()).get('host');
    if (host && url.host === host) return `${url.pathname}${url.search}`;
  } catch {}
  return '/inicial';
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
          redirectTo: await safeRedirect(formData.get('redirectTo')),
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

export async function logoutAction() {
  await signOut({ redirectTo: '/login' });
}

export type RegisterState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  email?: string;
};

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
    // A resposta é sempre a mesma ("Verifique seu e-mail"), exista ou não a conta,
    // para a tela de cadastro não revelar quais e-mails estão cadastrados.
    const baseUrl = await getBaseUrl();
    const existingUser = await prisma.usuario.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { email: true },
    });
    if (existingUser) {
      await sendAccountExistsEmail(existingUser.email, `${baseUrl}/login`, `${baseUrl}/recuperar-senha`);
    } else {
      const token = createRegisterToken(email);
      await sendSetPasswordEmail(email, `${baseUrl}/register/definir-senha?token=${encodeURIComponent(token)}`);
    }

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

// ---------------------------------------------------------------------------
// Recuperação de senha
// ---------------------------------------------------------------------------

// Hash da senha atual (usado para validar o link de recuperação)
async function senhaAtual(email: string) {
  const usuario = await prisma.usuario.findUnique({ where: { email }, select: { senha: true } });
  return usuario?.senha ?? null;
}

async function verifyResetToken(token: string | undefined | null) {
  return verifyPasswordResetToken(token, senhaAtual);
}

// Passo 1: o usuário informa o e-mail e recebe o link.
// A resposta é sempre a mesma, exista ou não a conta (para não revelar quem está cadastrado).
export async function requestPasswordResetAction(
  prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = z.string().trim().toLowerCase().email().safeParse(formData.get('email'));
  if (!parsed.success) {
    return { status: 'error', message: 'Por favor, insira um e-mail válido.' };
  }
  const email = parsed.data;

  try {
    const usuario = await prisma.usuario.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { email: true, senha: true },
    });
    if (usuario) {
      const token = createPasswordResetToken(usuario.email, usuario.senha);
      const link = `${await getBaseUrl()}/recuperar-senha/nova-senha?token=${encodeURIComponent(token)}`;
      await sendPasswordResetEmail(usuario.email, link);
    }
    return { status: 'success', email };
  } catch (error) {
    console.error('Erro ao enviar e-mail de recuperação de senha:', error);
    return { status: 'error', message: 'Ocorreu um erro ao enviar o e-mail. Tente novamente.' };
  }
}

// Passo 2: a partir do link do e-mail, o usuário escolhe a nova senha e já entra
export async function resetPasswordAction(
  prevState: SetPasswordState,
  formData: FormData,
): Promise<SetPasswordState> {
  const email = await verifyResetToken(formData.get('token') as string | null);
  if (!email) {
    return { message: 'Link inválido, expirado ou já usado. Peça um novo link de recuperação.' };
  }

  const parsed = setPasswordSchema.safeParse({
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? 'Senha inválida.' };
  }

  try {
    await prisma.usuario.update({
      where: { email },
      data: { senha: await bcryptjs.hash(parsed.data.password, 10) },
    });
  } catch (error) {
    console.error('Erro ao redefinir senha:', error);
    return { message: 'Ocorreu um erro ao salvar a nova senha. Tente novamente.' };
  }

  await signIn('credentials', {
    email,
    password: parsed.data.password,
    redirectTo: '/inicial',
  });
  return {};
}
