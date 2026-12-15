-- Leva o histórico de migrações ao esquema atual (prisma/schema.prisma).
-- Gerada com: prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma --script
--
-- O banco de produção JÁ está neste esquema: NÃO aplique esta migração nele.
-- Marque-a como aplicada com:  prisma migrate resolve --applied 20261214120000_sincronizar_esquema_atual
--
-- Em um banco novo/vazio ela roda normalmente. Em um banco antigo com linhas em "usuario",
-- as colunas "email" e "senha" (NOT NULL, sem default) fariam o ALTER falhar.

-- DropForeignKey
ALTER TABLE "evento" DROP CONSTRAINT "evento_projeto_fkey";

-- DropForeignKey
ALTER TABLE "membro" DROP CONSTRAINT "membro_id_proj_fkey";

-- DropForeignKey
ALTER TABLE "membro" DROP CONSTRAINT "membro_id_user_fkey";

-- DropForeignKey
ALTER TABLE "posts" DROP CONSTRAINT "posts_projeto_fkey";

-- DropForeignKey
ALTER TABLE "processo_seletivo" DROP CONSTRAINT "processo_seletivo_projeto_fkey";

-- AlterTable
ALTER TABLE "evento" DROP COLUMN "data",
ADD COLUMN     "banner" TEXT;

-- AlterTable
ALTER TABLE "processo_seletivo" ADD COLUMN     "imagem" TEXT;

-- AlterTable
ALTER TABLE "projeto" ADD COLUMN     "descricaoCurta" TEXT NOT NULL DEFAULT 'Descrição curta';

-- AlterTable
ALTER TABLE "usuario" ADD COLUMN     "admin" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "curso" TEXT,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "senha" TEXT NOT NULL,
ALTER COLUMN "RA" DROP NOT NULL;

-- CreateTable
CREATE TABLE "inscricao" (
    "id_user" TEXT NOT NULL,
    "id_proj" TEXT NOT NULL,
    "criada_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inscricao_pkey" PRIMARY KEY ("id_user","id_proj")
);

-- CreateTable
CREATE TABLE "notificacao" (
    "id" TEXT NOT NULL,
    "id_user" TEXT NOT NULL,
    "id_proj" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "ref_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "criada_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notificacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissao_cargo" (
    "id_proj" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "publicacoes" BOOLEAN NOT NULL DEFAULT false,
    "eventos" BOOLEAN NOT NULL DEFAULT false,
    "processos" BOOLEAN NOT NULL DEFAULT false,
    "apresentacao" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "permissao_cargo_pkey" PRIMARY KEY ("id_proj","cargo")
);

-- CreateIndex
CREATE INDEX "notificacao_id_user_lida_criada_em_idx" ON "notificacao"("id_user", "lida", "criada_em");

-- CreateIndex
CREATE INDEX "notificacao_ref_id_idx" ON "notificacao"("ref_id");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_RA_key" ON "usuario"("RA");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_projeto_fkey" FOREIGN KEY ("projeto") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricao" ADD CONSTRAINT "inscricao_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricao" ADD CONSTRAINT "inscricao_id_proj_fkey" FOREIGN KEY ("id_proj") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificacao" ADD CONSTRAINT "notificacao_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificacao" ADD CONSTRAINT "notificacao_id_proj_fkey" FOREIGN KEY ("id_proj") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permissao_cargo" ADD CONSTRAINT "permissao_cargo_id_proj_fkey" FOREIGN KEY ("id_proj") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membro" ADD CONSTRAINT "membro_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membro" ADD CONSTRAINT "membro_id_proj_fkey" FOREIGN KEY ("id_proj") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "processo_seletivo" ADD CONSTRAINT "processo_seletivo_projeto_fkey" FOREIGN KEY ("projeto") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento" ADD CONSTRAINT "evento_projeto_fkey" FOREIGN KEY ("projeto") REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
